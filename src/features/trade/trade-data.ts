/**
 * Symbol specs and demo starting prices. Keep SYMBOLS in sync with Demotrade-backend/src/symbols.js.
 */

export type Quote = 'USD' | 'JPY' | 'CAD';

/** Account type. Decides which symbols can be traded and where quotes come from. */
export type Broker = 'exness' | 'deriv';
export const BROKERS: Broker[] = ['exness', 'deriv'];
export const BROKER_LABELS: Record<Broker, string> = { exness: 'Exness', deriv: 'Deriv' };

export type SymbolSpec = {
  broker: Broker;
  digits: number;
  contractSize: number;
  quote: Quote;
  /** Size of one random-walk step in the demo ticker. */
  tickStep: number;
};

export const SYMBOLS: Record<string, SymbolSpec> = {
  XAUUSDm: { broker: 'exness', digits: 3, contractSize: 100, quote: 'USD', tickStep: 0.08 },
  EURUSDm: { broker: 'exness', digits: 5, contractSize: 100_000, quote: 'USD', tickStep: 0.00002 },
  CADJPYm: { broker: 'exness', digits: 3, contractSize: 100_000, quote: 'JPY', tickStep: 0.004 },
  GBPCADm: { broker: 'exness', digits: 5, contractSize: 100_000, quote: 'CAD', tickStep: 0.00003 },
  // Deriv synthetic indices: live prices from the Deriv public feed, so no demo tick step.
  'Boom 1000 Index': { broker: 'deriv', digits: 3, contractSize: 1, quote: 'USD', tickStep: 0 },
  'Crash 1000 Index': { broker: 'deriv', digits: 3, contractSize: 1, quote: 'USD', tickStep: 0 },
  'Boom 500 Index': { broker: 'deriv', digits: 3, contractSize: 1, quote: 'USD', tickStep: 0 },
  'Crash 500 Index': { broker: 'deriv', digits: 3, contractSize: 1, quote: 'USD', tickStep: 0 },
  'Volatility 10 Index': { broker: 'deriv', digits: 3, contractSize: 1, quote: 'USD', tickStep: 0 },
  'Volatility 25 Index': { broker: 'deriv', digits: 3, contractSize: 1, quote: 'USD', tickStep: 0 },
  'Volatility 50 Index': { broker: 'deriv', digits: 4, contractSize: 1, quote: 'USD', tickStep: 0 },
  'Volatility 75 Index': { broker: 'deriv', digits: 4, contractSize: 1, quote: 'USD', tickStep: 0 },
  'Volatility 100 Index': { broker: 'deriv', digits: 2, contractSize: 1, quote: 'USD', tickStep: 0 },
  'Step Index 500': { broker: 'deriv', digits: 1, contractSize: 1, quote: 'USD', tickStep: 0 },
  'Boom 100 Index': { broker: 'deriv', digits: 3, contractSize: 1, quote: 'USD', tickStep: 0 },
};

/** Deriv API symbol code for each Deriv symbol (from the public `active_symbols` call). */
export const DERIV_CODES: Record<string, string> = {
  'Boom 1000 Index': 'BOOM1000',
  'Crash 1000 Index': 'CRASH1000',
  'Boom 500 Index': 'BOOM500',
  'Crash 500 Index': 'CRASH500',
  'Volatility 10 Index': 'R_10',
  'Volatility 25 Index': 'R_25',
  'Volatility 50 Index': 'R_50',
  'Volatility 75 Index': 'R_75',
  'Volatility 100 Index': 'R_100',
  'Step Index 500': 'stpRNG5',
  'Boom 100 Index': 'BOOM100',
};

/** Symbols an account of this type can trade, in display order. */
export const symbolsFor = (broker: Broker) =>
  Object.keys(SYMBOLS).filter((s) => SYMBOLS[s].broker === broker);

/** Rates used to convert quote-currency P/L into the USD account currency. */
export const USD_RATES: Record<Quote, number> = { USD: 1, JPY: 155.23, CAD: 1.3985 };

/** Defaults until the backend account loads. Balance and positions come from Demotrade-backend. */
export const ACCOUNT = { currency: 'USD', leverage: 200 };

export type Position = {
  id: string;
  symbol: keyof typeof SYMBOLS;
  side: 'buy' | 'sell';
  volume: number;
  openPrice: number;
};

/**
 * Starting market prices; the demo ticker walks the Exness ones. Deriv ones are placeholders
 * until the live feed's first tick (see isLivePrice) and are never traded at.
 */
export const INITIAL_PRICES: Record<string, number> = {
  XAUUSDm: 4128.4,
  EURUSDm: 1.16012,
  CADJPYm: 112.02,
  GBPCADm: 1.8654,
  'Boom 1000 Index': 16019.532,
  'Crash 1000 Index': 5526.281,
  'Boom 500 Index': 5797.552,
  'Crash 500 Index': 2710.847,
  'Volatility 10 Index': 4940.525,
  'Volatility 25 Index': 3048.864,
  'Volatility 50 Index': 74.664,
  'Volatility 75 Index': 41019.3853,
  'Volatility 100 Index': 377.46,
  'Step Index 500': 3922.5,
  'Boom 100 Index': 96929.304,
};
