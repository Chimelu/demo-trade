import { useEffect, useState } from 'react';

import { isLiveFeed, quoteFeed, type Quote } from './quote-feed';
import type { WatchSymbol } from './watchlist';

function initialQuotes(symbols: WatchSymbol[]): Record<string, Quote | undefined> {
  if (isLiveFeed) return {}; // never show demo numbers as if they were live
  return Object.fromEntries(
    symbols.map((s) => [
      s.symbol,
      {
        bid: s.demo.bid,
        ask: Number((s.demo.bid + s.demo.spread * 10 ** -s.digits).toFixed(s.digits)),
        open: s.demo.open,
        low: s.demo.low,
        high: s.demo.high,
        time: Date.now(),
        dir: 'down' as const,
      },
    ]),
  );
}

/** Latest quote per symbol, kept up to date from the active feed. */
export function useQuotes(symbols: WatchSymbol[]) {
  const [quotes, setQuotes] = useState(() => initialQuotes(symbols));

  useEffect(
    () =>
      quoteFeed(symbols, (u) =>
        setQuotes((prev) => {
          const old = prev[u.symbol];
          const next: Quote = {
            bid: u.bid,
            ask: u.ask,
            time: u.time ?? Date.now(),
            open: u.open ?? old?.open ?? u.bid,
            low: Math.min(u.low ?? Infinity, old?.low ?? Infinity, u.bid),
            // MT5 day high/low are bid-based
            high: Math.max(u.high ?? -Infinity, old?.high ?? -Infinity, u.bid),
            dir: old && u.bid !== old.bid ? (u.bid > old.bid ? 'up' : 'down') : (old?.dir ?? 'up'),
          };
          return { ...prev, [u.symbol]: next };
        }),
      ),
    [symbols],
  );

  return quotes;
}
