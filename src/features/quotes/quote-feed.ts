import { DERIV_CODES } from '@/features/trade/trade-data';

import type { WatchSymbol } from './watchlist';

export type Quote = {
  bid: number;
  ask: number;
  /** Day open, used for change % / points. */
  open: number;
  low: number;
  high: number;
  /** Epoch ms of the last tick. */
  time: number;
  /** Direction of the last bid move: drives the red/blue price color. */
  dir: 'up' | 'down';
};

export type QuoteUpdate = Partial<Quote> & { symbol: string; bid: number; ask: number };

/** A source of quotes. Returns an unsubscribe function. */
export type QuoteFeed = (symbols: WatchSymbol[], onUpdate: (u: QuoteUpdate) => void) => () => void;

/** Random-walk ticker seeded from the watchlist demo values. */
export const demoFeed: QuoteFeed = (symbols, onUpdate) => {
  const bids = new Map(symbols.map((s) => [s.symbol, s.demo.bid]));

  const id = setInterval(() => {
    for (const s of symbols) {
      if (Math.random() < 0.45) continue; // not every symbol ticks every second
      const point = 10 ** -s.digits;
      const prev = bids.get(s.symbol)!;
      const step = Math.round((Math.random() - 0.5) * 8) || 1;
      const bid = Number((prev + step * point * Math.max(1, s.demo.spread / 10)).toFixed(s.digits));
      const spread = Math.max(1, s.demo.spread + Math.round((Math.random() - 0.5) * 4));
      bids.set(s.symbol, bid);
      onUpdate({ symbol: s.symbol, bid, ask: Number((bid + spread * point).toFixed(s.digits)), time: Date.now() });
    }
  }, 1000);

  return () => clearInterval(id);
};

/**
 * Live quotes from the local relay (server/quotes-relay.ts), which holds the Exness keys.
 * Protocol: app sends {type:'subscribe', symbols}; relay sends {type:'quote', ...QuoteUpdate}.
 */
export function relayFeed(url: string): QuoteFeed {
  return (symbols, onUpdate) => {
    let ws: WebSocket | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    let closed = false;

    const connect = () => {
      ws = new WebSocket(url);
      ws.onopen = () => {
        attempt = 0;
        ws?.send(JSON.stringify({ type: 'subscribe', symbols: symbols.map((s) => s.symbol) }));
      };
      ws.onmessage = (e) => {
        try {
          const msg = JSON.parse(String(e.data));
          if (msg.type === 'quote') onUpdate(msg);
        } catch {
          // ignore malformed frames
        }
      };
      ws.onclose = () => {
        if (closed) return;
        attempt += 1;
        retry = setTimeout(connect, Math.min(30_000, 1000 * 2 ** attempt)); // backoff
      };
    };

    connect();
    return () => {
      closed = true;
      clearTimeout(retry);
      ws?.close();
    };
  };
}

/** Deriv's public market-data gateway: no app id or token needed for ticks. */
const DERIV_WS_URL = 'wss://api.derivws.com/trading/v1/options/ws/public';

/**
 * Live quotes for Deriv accounts. Per symbol it streams ticks (bid/ask) and today's daily candle
 * (open/high/low). Symbols are mapped to Deriv codes with DERIV_CODES; unknown ones are skipped.
 */
export const derivFeed: QuoteFeed = (symbols, onUpdate) => {
  const byCode = new Map<string, string>();
  for (const s of symbols) {
    const code = DERIV_CODES[s.symbol];
    if (code) byCode.set(code, s.symbol);
  }
  const codes = [...byCode.keys()];
  const day = new Map<string, { open: number; high: number; low: number }>();

  let ws: WebSocket | null = null;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let ping: ReturnType<typeof setInterval> | undefined;
  let attempt = 0;
  let closed = false;

  const connect = () => {
    if (codes.length === 0) return;
    ws = new WebSocket(DERIV_WS_URL);
    ws.onopen = () => {
      attempt = 0;
      ws?.send(JSON.stringify({ ticks: codes, subscribe: 1 }));
      for (const code of codes) {
        ws?.send(
          JSON.stringify({
            ticks_history: code,
            style: 'candles',
            granularity: 86400,
            end: 'latest',
            count: 1,
            subscribe: 1,
          }),
        );
      }
      // Keeps idle connections from being dropped.
      ping = setInterval(() => ws?.send(JSON.stringify({ ping: 1 })), 30_000);
    };
    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(String(e.data));
        if (msg.msg_type === 'ohlc' && msg.ohlc) {
          const o = msg.ohlc;
          day.set(o.symbol, { open: Number(o.open), high: Number(o.high), low: Number(o.low) });
        } else if (msg.msg_type === 'tick' && msg.tick) {
          const t = msg.tick;
          const symbol = byCode.get(t.symbol);
          if (!symbol) return;
          const d = day.get(t.symbol);
          onUpdate({
            symbol,
            bid: Number(t.bid),
            ask: Number(t.ask),
            time: Number(t.epoch) * 1000,
            ...(d ?? {}),
          });
        }
        // The first 'candles' reply can be yesterday's candle; today's arrives as 'ohlc'.
      } catch {
        // ignore malformed frames
      }
    };
    ws.onclose = () => {
      clearInterval(ping);
      if (closed) return;
      attempt += 1;
      retry = setTimeout(connect, Math.min(30_000, 1000 * 2 ** attempt)); // backoff
    };
  };

  connect();
  return () => {
    closed = true;
    clearTimeout(retry);
    clearInterval(ping);
    ws?.close();
  };
};

const RELAY_URL = process.env.EXPO_PUBLIC_QUOTES_URL;

/** Live relay when EXPO_PUBLIC_QUOTES_URL is set, otherwise the demo ticker. */
export const quoteFeed: QuoteFeed = RELAY_URL ? relayFeed(RELAY_URL) : demoFeed;
export const isLiveFeed = Boolean(RELAY_URL);
