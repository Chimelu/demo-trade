/**
 * History row shapes. Rows are built from the backend in use-history.ts and are oldest-first,
 * like MT5 (the screen opens scrolled to the newest at the bottom).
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
