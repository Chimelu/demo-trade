import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { getSessionUser } from '@/features/auth/session';
import { SYMBOLS } from '@/features/trade/trade-data';
import { api } from '@/lib/api';

import type { ClosedPosition, Deal, HistoryOrder, Side } from './history-data';

type ApiTrade = {
  id: string;
  symbol: string;
  side: Side;
  volume: number;
  openPrice: number;
  closePrice: number;
  profit: number;
  openedAt: string;
  closedAt: string;
};
type ApiTransaction = { id: string; type: string; amount: number; createdAt: string };

export type HistoryData = { deals: Deal[]; positions: ClosedPosition[]; orders: HistoryOrder[] };

const pad = (n: number) => String(n).padStart(2, '0');
/** MT5 timestamp: 2026.11.26 14:16:31 (local time). */
function mt5Time(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
const opposite = (s: Side): Side => (s === 'buy' ? 'sell' : 'buy');
const priceText = (symbol: string, n: number) => n.toFixed(SYMBOLS[symbol]?.digits ?? 5);

/**
 * MT5 views of the same data: each closed trade is an "in" and an "out" deal (and two filled
 * market orders); each wallet top-up is a balance deal.
 */
export function buildHistory(trades: ApiTrade[], transactions: ApiTransaction[]): HistoryData {
  type Timed<T> = { at: number; row: T };
  const deals: Timed<Deal>[] = [];
  const orders: Timed<HistoryOrder>[] = [];

  for (const tx of transactions) {
    deals.push({
      at: Date.parse(tx.createdAt),
      row: {
        id: `tx-${tx.id}`,
        kind: 'balance',
        comment:
          tx.type === 'initial'
            ? 'Initial deposit'
            : tx.type === 'withdrawal'
              ? 'Withdrawal'
              : 'Deposit',
        time: mt5Time(tx.createdAt),
        amount: tx.amount,
      },
    });
  }

  for (const t of trades) {
    const open = priceText(t.symbol, t.openPrice);
    const close = priceText(t.symbol, t.closePrice);
    const base = { kind: 'trade' as const, symbol: t.symbol, volume: t.volume };
    deals.push(
      {
        at: Date.parse(t.openedAt),
        row: {
          ...base,
          id: `${t.id}-in`,
          side: t.side,
          entry: 'in',
          price: open,
          time: mt5Time(t.openedAt),
        },
      },
      {
        at: Date.parse(t.closedAt),
        row: {
          ...base,
          id: `${t.id}-out`,
          side: opposite(t.side),
          entry: 'out',
          price: close,
          time: mt5Time(t.closedAt),
          profit: t.profit,
        },
      },
    );
    const order = {
      symbol: t.symbol,
      volume: t.volume,
      type: 'market' as const,
      state: 'filled' as const,
    };
    orders.push(
      {
        at: Date.parse(t.openedAt),
        row: { ...order, id: `${t.id}-o1`, side: t.side, price: open, time: mt5Time(t.openedAt) },
      },
      {
        at: Date.parse(t.closedAt),
        row: {
          ...order,
          id: `${t.id}-o2`,
          side: opposite(t.side),
          price: close,
          time: mt5Time(t.closedAt),
        },
      },
    );
  }

  const byTime = <T>(rows: Timed<T>[]) => rows.sort((a, b) => a.at - b.at).map((r) => r.row);
  const positions = [...trades]
    .sort((a, b) => Date.parse(a.closedAt) - Date.parse(b.closedAt))
    .map((t) => ({
      id: t.id,
      symbol: t.symbol,
      side: t.side,
      volume: t.volume,
      openPrice: priceText(t.symbol, t.openPrice),
      closePrice: priceText(t.symbol, t.closePrice),
      time: mt5Time(t.closedAt),
      profit: t.profit,
    }));

  return { deals: byTime(deals), positions, orders: byTime(orders) };
}

/** Signed-in user's closed trades + wallet top-ups, reloaded whenever the History tab is shown. */
export function useHistory() {
  const [data, setData] = useState<HistoryData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const userId = getSessionUser()?.id;
      Promise.all([
        api<{ trades: ApiTrade[] }>('/api/trades/history'),
        api<{ transactions: ApiTransaction[] }>('/api/wallet/transactions'),
      ])
        .then(([h, w]) => {
          if (active && getSessionUser()?.id === userId) {
            setData(buildHistory(h.trades, w.transactions));
            setError(null);
          }
        })
        .catch((e: Error) => active && setError(e.message));
      return () => {
        active = false;
      };
    }, []),
  );

  return { data, error };
}
