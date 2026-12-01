import { useEffect, useMemo, useState } from 'react';

import {
  ACCOUNT,
  INITIAL_PRICES,
  POSITIONS,
  SYMBOLS,
  USD_RATES,
  type Position,
} from './trade-data';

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

const TICK_MS = 1000;

/** Demo market: random-walks each symbol's price every second. Swap for a real quotes stream later. */
function useDemoPrices() {
  const [prices, setPrices] = useState(INITIAL_PRICES);

  useEffect(() => {
    const id = setInterval(() => {
      setPrices((prev) => {
        const next = { ...prev };
        for (const [symbol, spec] of Object.entries(SYMBOLS)) {
          const steps = Math.round((Math.random() - 0.5) * 6); // -3..3
          next[symbol] = Number((prev[symbol] + steps * spec.tickStep).toFixed(spec.digits));
        }
        return next;
      });
    }, TICK_MS);
    return () => clearInterval(id);
  }, []);

  return prices;
}

/** Account figures from positions + prices, using MT5 formulas (P/L and margin converted to USD). */
export function computeAccount(
  positions: Position[],
  prices: Record<string, number>,
): AccountSnapshot {
  const live = positions.map((p) => {
    const spec = SYMBOLS[p.symbol];
    const currentPrice = prices[p.symbol];
    const direction = p.side === 'buy' ? 1 : -1;
    const toUsd = 1 / USD_RATES[spec.quote];
    return {
      ...p,
      currentPrice,
      profit: (currentPrice - p.openPrice) * direction * p.volume * spec.contractSize * toUsd,
      margin: (p.volume * spec.contractSize * currentPrice * toUsd) / ACCOUNT.leverage,
    };
  });

  const profit = live.reduce((sum, p) => sum + p.profit, 0);
  const margin = live.reduce((sum, p) => sum + p.margin, 0);
  const equity = ACCOUNT.balance + profit;

  return {
    currency: ACCOUNT.currency,
    balance: ACCOUNT.balance,
    equity,
    margin,
    freeMargin: equity - margin,
    marginLevel: margin > 0 ? (equity / margin) * 100 : null,
    profit,
    positions: live,
  };
}

export function useLiveAccount(): AccountSnapshot {
  const prices = useDemoPrices();
  return useMemo(() => computeAccount(POSITIONS, prices), [prices]);
}
