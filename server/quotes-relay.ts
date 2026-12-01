/**
 * Quotes relay: keeps the Exness keys on this machine and streams live quotes to the app.
 *
 *   app ──ws://host:8787──▶ relay ──signed wss──▶ Exness access point (/ws/ticks)
 *
 * Run: npm run quotes-relay   (reads .env)   Health: http://localhost:8787/health
 */
import { createServer } from 'node:http';

import WebSocket, { WebSocketServer } from 'ws';

import { ExnessClient, subscribeTicks } from './exness/client.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // env may come from the shell instead
}

function requireEnv(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} in .env`);
  return v;
}

const PORT = Number(process.env.QUOTES_RELAY_PORT ?? 8787);
const exness = new ExnessClient({
  apiKey: requireEnv('EXNESS_API_KEY'),
  secretKey: requireEnv('EXNESS_SECRET_KEY'),
  accountId: requireEnv('EXNESS_ACCOUNT_ID'),
  gatewayUrl: process.env.EXNESS_GATEWAY_URL,
  accessPoint: process.env.EXNESS_ACCESS_POINT,
  wsProtocol: process.env.EXNESS_WS_PROTOCOL ?? 'exness-ws-protocol',
});

type Quote = { symbol: string; bid: number; ask: number; time: number; open?: number; low?: number; high?: number };

const latest = new Map<string, Quote>();
const daily = new Map<string, { open?: number; low?: number; high?: number }>();
const wanted = new Set<string>();
const status = { exness: 'idle' as string, lastError: '', ticks: 0, startedAt: new Date().toISOString() };

// ---------- tick parsing (payload shape isn't in the public docs, so parse defensively) ----------

const num = (v: unknown) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);

function toMs(t: unknown): number {
  const n = num(t);
  if (Number.isFinite(n)) return n < 1e12 ? n * 1000 : n; // seconds → ms
  const parsed = typeof t === 'string' ? Date.parse(t) : NaN;
  return Number.isFinite(parsed) ? parsed : Date.now();
}

/** Finds every {instrument|symbol, bid, ask} object anywhere in a message. */
function extractTicks(node: unknown, out: Quote[] = []): Quote[] {
  if (Array.isArray(node)) node.forEach((n) => extractTicks(n, out));
  else if (node && typeof node === 'object') {
    const o = node as Record<string, unknown>;
    const symbol = o.instrument ?? o.symbol ?? o.name;
    const bid = num(o.bid);
    const ask = num(o.ask);
    if (typeof symbol === 'string' && Number.isFinite(bid) && Number.isFinite(ask)) {
      out.push({ symbol, bid, ask, time: toMs(o.timestamp ?? o.time ?? o.ts) });
    } else {
      Object.values(o).forEach((v) => extractTicks(v, out));
    }
  }
  return out;
}

// ---------- daily open/high/low (best effort; endpoint from third-party docs) ----------

async function refreshDaily(symbol: string) {
  try {
    const q = `instrument=${encodeURIComponent(symbol)}&timeframe=D1&count=1`;
    const data = await exness.apiGet(`/v1/market-data/accounts/${process.env.EXNESS_ACCOUNT_ID}/candles?${q}`);
    const list: unknown[] = Array.isArray(data) ? data : (data?.candles ?? data?.items ?? []);
    const c = list.at(-1) as Record<string, unknown> | undefined;
    if (!c) return;
    daily.set(symbol, { open: num(c.open ?? c.o), high: num(c.high ?? c.h), low: num(c.low ?? c.l) });
  } catch (e) {
    console.warn(`[daily] ${symbol}: ${(e as Error).message} (falling back to session high/low)`);
  }
}

// ---------- upstream (Exness) ----------

let upstream: WebSocket | null = null;
let attempt = 0;
let loggedRaw = 0;

async function connectUpstream() {
  status.exness = 'connecting';
  try {
    const ap = await exness.resolveAccessPoint();
    console.log(`[exness] access point ${ap}`);
    upstream = await exness.openTicksSocket();
  } catch (e) {
    return scheduleReconnect((e as Error).message);
  }

  upstream.on('open', () => {
    attempt = 0;
    status.exness = 'connected';
    status.lastError = '';
    console.log(`[exness] ticks stream open; subscribing ${[...wanted].join(', ') || '(none yet)'}`);
    subscribeTicks(upstream!, [...wanted]);
  });

  upstream.on('message', (raw) => {
    let msg: unknown;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }
    const ticks = extractTicks(msg);
    if (!ticks.length && loggedRaw < 5) {
      loggedRaw += 1;
      console.log('[exness] message:', raw.toString().slice(0, 500));
    }
    for (const t of ticks) {
      status.ticks += 1;
      const d = daily.get(t.symbol) ?? {};
      const q: Quote = { ...t, ...d };
      latest.set(t.symbol, q);
      broadcast(q);
    }
  });

  upstream.on('unexpected-response', (_req, res) => {
    let body = '';
    res.on('data', (c) => (body += c));
    res.on('end', () => scheduleReconnect(`handshake ${res.statusCode}: ${body.slice(0, 300)}`));
  });
  upstream.on('error', (e) => console.warn('[exness] socket error:', e.message));
  upstream.on('close', (code, reason) => scheduleReconnect(`closed ${code} ${reason.toString()}`));
}

let reconnectTimer: NodeJS.Timeout | undefined;
function scheduleReconnect(reason: string) {
  if (reconnectTimer) return;
  status.exness = 'reconnecting';
  status.lastError = reason;
  attempt += 1;
  const delay = Math.min(60_000, 1000 * 2 ** attempt); // backoff: docs warn against reconnect loops
  console.warn(`[exness] ${reason}; retry in ${delay / 1000}s`);
  upstream?.removeAllListeners();
  upstream?.terminate();
  upstream = null;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = undefined;
    void connectUpstream();
  }, delay);
}

// ---------- downstream (app) ----------

const http = createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ...status, symbols: [...wanted], quotes: Object.fromEntries(latest) }, null, 2));
    return;
  }
  res.writeHead(404).end();
});

const clients = new Map<WebSocket, Set<string>>();
const wss = new WebSocketServer({ server: http });

function broadcast(q: Quote) {
  const frame = JSON.stringify({ type: 'quote', ...q });
  for (const [ws, syms] of clients) if (syms.has(q.symbol) && ws.readyState === WebSocket.OPEN) ws.send(frame);
}

wss.on('connection', (ws) => {
  clients.set(ws, new Set());
  ws.on('message', (raw) => {
    let msg: { type?: string; symbols?: unknown };
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }
    if (msg.type !== 'subscribe' || !Array.isArray(msg.symbols)) return;

    const syms = msg.symbols.filter((s): s is string => typeof s === 'string').slice(0, 50);
    clients.set(ws, new Set(syms));

    const fresh = syms.filter((s) => !wanted.has(s));
    fresh.forEach((s) => wanted.add(s));
    if (fresh.length) {
      fresh.forEach((s) => void refreshDaily(s));
      if (upstream?.readyState === WebSocket.OPEN) subscribeTicks(upstream, fresh);
    }
    for (const s of syms) {
      const q = latest.get(s);
      if (q) ws.send(JSON.stringify({ type: 'quote', ...q }));
    }
  });
  ws.on('close', () => clients.delete(ws));
});

setInterval(() => wanted.forEach((s) => void refreshDaily(s)), 60 * 60 * 1000); // hourly

http.listen(PORT, () => {
  console.log(`[relay] listening on ws://localhost:${PORT}  (health: http://localhost:${PORT}/health)`);
  void connectUpstream();
});
