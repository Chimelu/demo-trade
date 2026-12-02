import { useEffect, useState } from 'react';

import { isLiveFeed, quoteFeed, type Quote, type QuoteFeed } from './quote-feed';
import type { WatchSymbol } from './watchlist';

function initialQuotes(symbols: WatchSymbol[], live: boolean): Record<string, Quote | undefined> {
  if (live) return {}; // never show demo numbers as if they were live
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

/**
 * Latest quote per symbol, kept up to date from `feed` (the Exness relay/demo feed by default).
 * Pass `live` for feeds that are always real so demo numbers are never shown.
 */
export function useQuotes(symbols: WatchSymbol[], feed: QuoteFeed = quoteFeed, live = isLiveFeed) {
  const [quotes, setQuotes] = useState(() => initialQuotes(symbols, live));

  // New symbol list (e.g. switched account type): start again from empty / demo values.
  const [prevSymbols, setPrevSymbols] = useState(symbols);
  if (prevSymbols !== symbols) {
    setPrevSymbols(symbols);
    setQuotes(initialQuotes(symbols, live));
  }

  useEffect(
    () =>
      feed(symbols, (u) =>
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
    [symbols, feed],
  );

  return quotes;
}
