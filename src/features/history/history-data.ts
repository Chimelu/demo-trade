/**
 * DEMO DATA — replace with the real account history feed.
 * Rows are oldest-first, like MT5 (the screen opens scrolled to the newest at the bottom).
 */

export type Side = 'buy' | 'sell';

export type Deal =
  | {
      id: string;
      kind: 'trade';
      symbol: string;
      side: Side;
      entry: 'in' | 'out';
      volume: number;
      price: string;
      time: string;
      /** Only closing ("out") deals realise profit. */
      profit?: number;
      swap?: number;
      commission?: number;
    }
  | { id: string; kind: 'balance'; comment: string; time: string; amount: number };

export type ClosedPosition = {
  id: string;
  symbol: string;
  side: Side;
  volume: number;
  openPrice: string;
  closePrice: string;
  time: string;
  profit: number;
};

export type HistoryOrder = {
  id: string;
  symbol: string;
  side: Side;
  volume: number;
  type: 'market' | 'limit' | 'stop';
  price: string;
  state: 'filled' | 'canceled';
  time: string;
};

export const DEALS: Deal[] = [
  { id: 'd1', kind: 'balance', comment: 'D-ALLINT-USD-INT-1270011201254', time: '2026.10.28 09:12:44', amount: 100.0 },
  { id: 'd2', kind: 'trade', symbol: 'XAUUSDm', side: 'buy', entry: 'in', volume: 0.01, price: '4012.350', time: '2026.10.29 10:03:11' },
  { id: 'd3', kind: 'trade', symbol: 'XAUUSDm', side: 'sell', entry: 'out', volume: 0.01, price: '4031.880', time: '2026.10.29 15:44:02', profit: 19.53 },
  { id: 'd4', kind: 'balance', comment: 'D-ALLINT-USD-INT-1271553090412', time: '2026.11.02 11:20:37', amount: 149.55 },
  { id: 'd5', kind: 'trade', symbol: 'EURUSDm', side: 'buy', entry: 'in', volume: 0.1, price: '1.15402', time: '2026.11.02 13:05:51' },
  { id: 'd6', kind: 'trade', symbol: 'EURUSDm', side: 'sell', entry: 'out', volume: 0.1, price: '1.16003', time: '2026.11.03 16:47:20', profit: 60.09 },
  { id: 'd7', kind: 'balance', comment: 'W-NGBANKGT-USD-1759302215840', time: '2026.11.03 18:02:11', amount: -294.3 },
  { id: 'd8', kind: 'trade', symbol: 'XAUUSDm', side: 'sell', entry: 'in', volume: 0.01, price: '4050.120', time: '2026.11.04 08:22:10' },
  { id: 'd9', kind: 'trade', symbol: 'XAUUSDm', side: 'buy', entry: 'out', volume: 0.01, price: '4044.482', time: '2026.11.04 09:14:58', profit: 5.64 },
  { id: 'd10', kind: 'trade', symbol: 'XAUUSDm', side: 'buy', entry: 'in', volume: 0.01, price: '4042.822', time: '2026.11.04 12:51:39' },
  { id: 'd11', kind: 'trade', symbol: 'XAUUSDm', side: 'sell', entry: 'out', volume: 0.01, price: '4036.222', time: '2026.11.04 13:16:14', profit: -6.6 },
  { id: 'd12', kind: 'trade', symbol: 'XAUUSDm', side: 'sell', entry: 'in', volume: 0.01, price: '4123.506', time: '2026.11.05 08:01:37' },
  { id: 'd13', kind: 'trade', symbol: 'XAUUSDm', side: 'buy', entry: 'out', volume: 0.01, price: '4127.000', time: '2026.11.05 08:08:02', profit: -3.49 },
  { id: 'd14', kind: 'balance', comment: 'W-NGBANKGT-USD-1761031761926', time: '2026.11.05 14:18:35', amount: -30.0 },
  { id: 'd15', kind: 'balance', comment: 'D-ALLINT-USD-INT-1274467446786', time: '2026.11.26 10:49:08', amount: 28.57 },
  { id: 'd16', kind: 'trade', symbol: 'GBPCADm', side: 'sell', entry: 'in', volume: 0.1, price: '1.86552', time: '2026.11.26 10:49:47' },
  { id: 'd17', kind: 'trade', symbol: 'GBPCADm', side: 'sell', entry: 'in', volume: 0.1, price: '1.86544', time: '2026.11.26 10:50:03' },
  { id: 'd18', kind: 'trade', symbol: 'GBPCADm', side: 'buy', entry: 'out', volume: 0.1, price: '1.86536', time: '2026.11.26 14:16:31', profit: 1.13 },
  { id: 'd19', kind: 'trade', symbol: 'GBPCADm', side: 'buy', entry: 'out', volume: 0.1, price: '1.86536', time: '2026.11.26 14:16:31', profit: 0.56 },
  { id: 'd20', kind: 'balance', comment: 'W-NGBANKGT-USD-1837067169798', time: '2026.11.27 14:09:28', amount: -30.1 },
];

export const POSITIONS: ClosedPosition[] = [
  { id: 'p1', symbol: 'XAUUSDm', side: 'buy', volume: 0.01, openPrice: '4012.350', closePrice: '4031.880', time: '2026.10.29 15:44:02', profit: 19.53 },
  { id: 'p2', symbol: 'EURUSDm', side: 'buy', volume: 0.1, openPrice: '1.15402', closePrice: '1.16003', time: '2026.11.03 16:47:20', profit: 60.09 },
  { id: 'p3', symbol: 'XAUUSDm', side: 'sell', volume: 0.01, openPrice: '4050.120', closePrice: '4044.482', time: '2026.11.04 09:14:58', profit: 5.64 },
  { id: 'p4', symbol: 'XAUUSDm', side: 'buy', volume: 0.01, openPrice: '4042.822', closePrice: '4036.222', time: '2026.11.04 13:16:14', profit: -6.6 },
  { id: 'p5', symbol: 'XAUUSDm', side: 'sell', volume: 0.01, openPrice: '4123.506', closePrice: '4127.000', time: '2026.11.05 08:08:02', profit: -3.49 },
  { id: 'p6', symbol: 'GBPCADm', side: 'sell', volume: 0.1, openPrice: '1.86552', closePrice: '1.86536', time: '2026.11.26 14:16:31', profit: 1.13 },
  { id: 'p7', symbol: 'GBPCADm', side: 'sell', volume: 0.1, openPrice: '1.86544', closePrice: '1.86536', time: '2026.11.26 14:16:31', profit: 0.56 },
];

export const ORDERS: HistoryOrder[] = [
  { id: 'o1', symbol: 'XAUUSDm', side: 'buy', volume: 0.01, type: 'market', price: '4012.350', state: 'filled', time: '2026.10.29 10:03:11' },
  { id: 'o2', symbol: 'XAUUSDm', side: 'sell', volume: 0.01, type: 'market', price: '4031.880', state: 'filled', time: '2026.10.29 15:44:02' },
  { id: 'o3', symbol: 'EURUSDm', side: 'buy', volume: 0.1, type: 'limit', price: '1.15400', state: 'filled', time: '2026.11.02 13:05:51' },
  { id: 'o4', symbol: 'XAUUSDm', side: 'sell', volume: 0.01, type: 'limit', price: '4080.000', state: 'canceled', time: '2026.11.03 20:15:09' },
  { id: 'o5', symbol: 'XAUUSDm', side: 'sell', volume: 0.01, type: 'market', price: '4123.506', state: 'filled', time: '2026.11.05 08:01:37' },
  { id: 'o6', symbol: 'GBPCADm', side: 'sell', volume: 0.1, type: 'market', price: '1.86552', state: 'filled', time: '2026.11.26 10:49:47' },
  { id: 'o7', symbol: 'GBPCADm', side: 'sell', volume: 0.1, type: 'market', price: '1.86544', state: 'filled', time: '2026.11.26 10:50:03' },
  { id: 'o8', symbol: 'GBPCADm', side: 'buy', volume: 0.2, type: 'market', price: '1.86536', state: 'filled', time: '2026.11.26 14:16:31' },
];

export type HistorySummary = {
  deposit: number;
  withdrawal: number;
  profit: number;
  swap: number;
  commission: number;
  balance: number;
};

/** Footer totals, derived from the deals so they always agree with the list. */
export function summarize(deals: Deal[]): HistorySummary {
  const s = { deposit: 0, withdrawal: 0, profit: 0, swap: 0, commission: 0 };
  for (const d of deals) {
    if (d.kind === 'balance') {
      if (d.amount >= 0) s.deposit += d.amount;
      else s.withdrawal += d.amount;
    } else {
      s.profit += d.profit ?? 0;
      s.swap += d.swap ?? 0;
      s.commission += d.commission ?? 0;
    }
  }
  return { ...s, balance: s.deposit + s.withdrawal + s.profit + s.swap + s.commission };
}

/** MT5 style: plain number with 2 decimals, minus sign only. */
export const money = (n: number) => (Math.abs(n) < 0.005 ? 0 : n).toFixed(2);
