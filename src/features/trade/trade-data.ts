/**
 * DEMO DATA: replace with the real account + positions feed.
 */

export type Quote = 'USD' | 'JPY' | 'CAD';

export type SymbolSpec = {
  digits: number;
  contractSize: number;
  quote: Quote;
  /** Size of one random-walk step in the demo ticker. */
  tickStep: number;
};

export const SYMBOLS: Record<string, SymbolSpec> = {
  XAUUSDm: { digits: 3, contractSize: 100, quote: 'USD', tickStep: 0.08 },
  EURUSDm: { digits: 5, contractSize: 100_000, quote: 'USD', tickStep: 0.00002 },
  CADJPYm: { digits: 3, contractSize: 100_000, quote: 'JPY', tickStep: 0.004 },
  GBPCADm: { digits: 5, contractSize: 100_000, quote: 'CAD', tickStep: 0.00003 },
};

/** Rates used to convert quote-currency P/L into the USD account currency. */
export const USD_RATES: Record<Quote, number> = { USD: 1, JPY: 155.23, CAD: 1.3985 };

export const ACCOUNT = { currency: 'USD', balance: 10_000, leverage: 200 };

export type Position = {
  id: string;
  symbol: keyof typeof SYMBOLS;
  side: 'buy' | 'sell';
  volume: number;
  openPrice: number;
};

export const POSITIONS: Position[] = [
  { id: 'p1', symbol: 'CADJPYm', side: 'sell', volume: 0.37, openPrice: 113.604 },
  { id: 'p2', symbol: 'CADJPYm', side: 'sell', volume: 0.33, openPrice: 113.604 },
  { id: 'p3', symbol: 'CADJPYm', side: 'sell', volume: 0.58, openPrice: 113.544 },
  { id: 'p4', symbol: 'CADJPYm', side: 'sell', volume: 0.58, openPrice: 113.544 },
  { id: 'p5', symbol: 'XAUUSDm', side: 'buy', volume: 0.05, openPrice: 4112.36 },
  { id: 'p6', symbol: 'XAUUSDm', side: 'buy', volume: 0.03, openPrice: 4121.905 },
  { id: 'p7', symbol: 'EURUSDm', side: 'buy', volume: 0.2, openPrice: 1.15784 },
  { id: 'p8', symbol: 'GBPCADm', side: 'sell', volume: 0.1, openPrice: 1.86552 },
  { id: 'p9', symbol: 'CADJPYm', side: 'sell', volume: 0.81, openPrice: 113.466 },
];

/** Starting market prices; the demo ticker walks these. */
export const INITIAL_PRICES: Record<string, number> = {
  XAUUSDm: 4128.4,
  EURUSDm: 1.16012,
  CADJPYm: 112.02,
  GBPCADm: 1.8654,
};
