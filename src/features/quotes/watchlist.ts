import { INITIAL_PRICES, SYMBOLS, type Broker } from '@/features/trade/trade-data';

export type SymbolIcon =
  | { type: 'glyph'; bg: string; glyph: 'bitcoin' }
  | { type: 'letter'; bg: string; text: string }
  /** Two overlapping circles: base top-left, quote bottom-right (letter or bundled flag). */
  | { type: 'pair'; base: PairPart; quote: PairPart };

type PairPart = { flag: 'gb' | 'ca' | 'us' } | { text: string; bg: string };

export type WatchSymbol = {
  symbol: string;
  digits: number;
  icon: SymbolIcon;
  /** Demo starting values (bid, spread in points, day open/low/high). Ignored when live. */
  demo: { bid: number; spread: number; open: number; low: number; high: number };
};

export const WATCHLIST: WatchSymbol[] = [
  {
    symbol: 'BTCUSDm',
    digits: 2,
    icon: { type: 'glyph', bg: '#F7931A', glyph: 'bitcoin' },
    demo: { bid: 59588.38, spread: 640, open: 59938.56, low: 59165.24, high: 60579.62 },
  },
  {
    symbol: 'US30m',
    digits: 1,
    icon: { type: 'letter', bg: '#3F7A4C', text: '30M' },
    demo: { bid: 50996.3, spread: 13, open: 51011.4, low: 50886.4, high: 51070.3 },
  },
  {
    symbol: 'XAUUSDm',
    digits: 3,
    icon: { type: 'pair', base: { text: 'X', bg: '#3F7A4C' }, quote: { flag: 'us' } },
    demo: { bid: 3658.566, spread: 199, open: 3693.793, low: 3646.194, high: 3704.782 },
  },
  {
    symbol: 'USOILm',
    digits: 3,
    icon: { type: 'letter', bg: '#3D3A6B', text: 'U' },
    demo: { bid: 83.415, spread: 14, open: 82.731, low: 82.225, high: 84.04 },
  },
  {
    symbol: 'DE30m',
    digits: 1,
    icon: { type: 'letter', bg: '#8C3A7E', text: 'D' },
    demo: { bid: 25475.6, spread: 7, open: 25586.1, low: 25423.6, high: 25647.6 },
  },
  {
    symbol: 'GBPCADm',
    digits: 5,
    icon: { type: 'pair', base: { flag: 'gb' }, quote: { flag: 'ca' } },
    demo: { bid: 1.86517, spread: 18, open: 1.8664, low: 1.86404, high: 1.86743 },
  },
];

const BOOM = '#6B5D4B';
const CRASH = '#5E4A86';
const VOL = '#3E8C84';
const STEP = '#A5674E';

/** Deriv watchlist. Prices are always live (Deriv public feed), so `demo` is only a placeholder. */
const deriv = (symbol: string, letter: string, bg: string): WatchSymbol => {
  const bid = INITIAL_PRICES[symbol];
  return {
    symbol,
    digits: SYMBOLS[symbol].digits,
    icon: { type: 'letter', bg, text: letter },
    demo: { bid, spread: 0, open: bid, low: bid, high: bid },
  };
};

export const DERIV_WATCHLIST: WatchSymbol[] = [
  deriv('Boom 1000 Index', 'B', BOOM),
  deriv('Crash 1000 Index', 'C', CRASH),
  deriv('Boom 500 Index', 'B', BOOM),
  deriv('Crash 500 Index', 'C', CRASH),
  deriv('Volatility 10 Index', 'V', VOL),
  deriv('Volatility 25 Index', 'V', VOL),
  deriv('Volatility 50 Index', 'V', VOL),
  deriv('Volatility 75 Index', 'V', VOL),
  deriv('Volatility 100 Index', 'V', CRASH),
  deriv('Step Index 500', 'S', STEP),
  deriv('Boom 100 Index', 'B', BOOM),
];

export const WATCHLISTS: Record<Broker, WatchSymbol[]> = { exness: WATCHLIST, deriv: DERIV_WATCHLIST };
