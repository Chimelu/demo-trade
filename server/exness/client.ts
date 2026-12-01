/**
 * Minimal Exness Trader API client: access-point discovery, signed REST GETs, signed ticks WebSocket.
 * Docs: https://www.exness-api.com/  SERVER-ONLY.
 */
import WebSocket from 'ws';

import { loadPrivateKey, signRequest } from './signing.ts';

export type ExnessConfig = {
  apiKey: string;
  secretKey: string;
  accountId: string;
  /** Gateway host from Key Management's DNS widget (used only for access-point discovery). */
  gatewayUrl?: string;
  /** Skip discovery by setting the account's access point directly. */
  accessPoint?: string;
  /** WebSocket subprotocol used by the docs' helper; set '' to send none. */
  wsProtocol: string;
};

const withScheme = (host: string) => (/^https?:\/\//.test(host) ? host : `https://${host}`).replace(/\/$/, '');

export class ExnessClient {
  private cfg: ExnessConfig;
  private key;
  private accessPoint?: string;

  constructor(cfg: ExnessConfig) {
    this.cfg = cfg;
    this.key = loadPrivateKey(cfg.secretKey);
    if (cfg.accessPoint) this.accessPoint = withScheme(cfg.accessPoint);
  }

  private headers(method: string, path: string) {
    return signRequest({ apiKey: this.cfg.apiKey, key: this.key, method, path });
  }

  private async get(base: string, path: string) {
    const res = await fetch(base + path, { headers: this.headers('GET', path) });
    const text = await res.text();
    if (!res.ok) throw new Error(`GET ${path} → ${res.status} ${text.slice(0, 300)}`);
    return text ? JSON.parse(text) : null;
  }

  /** Resolves (and caches) the account's access point, per the docs' discovery flow. */
  async resolveAccessPoint(): Promise<string> {
    if (this.accessPoint) return this.accessPoint;
    if (!this.cfg.gatewayUrl) throw new Error('Set EXNESS_GATEWAY_URL (or EXNESS_ACCESS_POINT) in .env');
    const path = `/v1/trading/access-point?account_id=${encodeURIComponent(this.cfg.accountId)}`;
    const data = await this.get(withScheme(this.cfg.gatewayUrl), path);
    if (!data?.access_point) throw new Error(`Discovery returned no access_point: ${JSON.stringify(data)}`);
    this.accessPoint = withScheme(String(data.access_point));
    return this.accessPoint;
  }

  /** Signed GET against the access point (path must start with /v1/...). */
  async apiGet(path: string) {
    return this.get(await this.resolveAccessPoint(), path);
  }

  /** Opens the signed real-time ticks stream. Caller subscribes with subscribeTicks(). */
  async openTicksSocket(): Promise<WebSocket> {
    const base = await this.resolveAccessPoint();
    const path = `/v1/server-events/accounts/${encodeURIComponent(this.cfg.accountId)}/ws/ticks`;
    const url = base.replace(/^http/, 'ws') + path;
    const protocols = this.cfg.wsProtocol ? [this.cfg.wsProtocol] : undefined;
    return new WebSocket(url, protocols, { headers: this.headers('GET', path) });
  }
}

let subId = 0;
/** Official subscribe envelope: {"id": ..., "subscribe": {"event": "ticks", "instruments": [...]}} */
export function subscribeTicks(ws: WebSocket, instruments: string[]) {
  if (!instruments.length) return;
  subId += 1;
  ws.send(JSON.stringify({ id: `ticks-${subId}`, subscribe: { event: 'ticks', instruments } }));
}
