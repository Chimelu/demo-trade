import { useMemo } from 'react';

import { useAccountState, type Account } from './account-store';
import { usePrices } from './price-store';
import { ACCOUNT, SYMBOLS, USD_RATES, type Position } from './trade-data';

export type LivePosition = Position & { currentPrice: number; profit: number };

export type AccountSnapshot = {
  currency: string;
  balance: number;
  equity: number;
  margin: number;
  freeMargin: number;
  /** null when there's no margin in use (MT5 hides the line). */
  marginLevel: number | null;
  profit: number;
  positions: LivePosition[];
};

/** Account figures from balance + positions + prices, using MT5 formulas (P/L and margin converted to USD). */
export function computeAccount(
  account: Pick<Account, 'currency' | 'balance' | 'leverage' | 'positions'>,
  prices: Record<string, number>,
): AccountSnapshot {
  const live = account.positions.map((p) => {
    const spec = SYMBOLS[p.symbol];
    const currentPrice = prices[p.symbol];
    const direction = p.side === 'buy' ? 1 : -1;
    const toUsd = 1 / USD_RATES[spec.quote];
    return {
      ...p,
      currentPrice,
      profit: (currentPrice - p.openPrice) * direction * p.volume * spec.contractSize * toUsd,
      margin: (p.volume * spec.contractSize * currentPrice * toUsd) / account.leverage,
    };
  });

  const profit = live.reduce((sum, p) => sum + p.profit, 0);
  const margin = live.reduce((sum, p) => sum + p.margin, 0);
  const equity = account.balance + profit;

  return {
    currency: account.currency,
    balance: account.balance,
    equity,
    margin,
    freeMargin: equity - margin,
    marginLevel: margin > 0 ? (equity / margin) * 100 : null,
    profit,
    positions: live,
  };
}

const EMPTY_ACCOUNT = { ...ACCOUNT, balance: 0, positions: [] };

/** Live account: server balance/positions, re-priced every tick of the demo market. */
export function useLiveAccount() {
  const prices = usePrices();
  const { account, status, error } = useAccountState();
  const snapshot = useMemo(
    () => computeAccount(account ?? EMPTY_ACCOUNT, prices),
    [account, prices],
  );
  return { ...snapshot, status, error };
}
