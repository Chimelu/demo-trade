/**
 * DEMO candle history: a seeded random walk so the chart looks the same on every launch.
 * Replace with real history (e.g. the relay's candles endpoint) later.
 */
export type Candle = { t: number; o: number; h: number; l: number; c: number };

export const H1 = 60 * 60 * 1000;

/** Small deterministic PRNG (mulberry32). */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Options = {
  count: number;
  /** Close of the newest candle; the series is shifted to end here. */
  lastClose: number;
  /** Typical per-candle move as a fraction of price. */
  volatility: number;
  timeframeMs?: number;
  seed?: number;
};

export function generateCandles({ count, lastClose, volatility, timeframeMs = H1, seed = 7 }: Options): Candle[] {
  const rand = rng(seed);
  const now = Math.floor(Date.now() / timeframeMs) * timeframeMs;
  const out: Candle[] = [];
  // Mean-reverting walk (slow swing + fast noise) so the market ranges like real BTC H1 instead of trending away.
  let swing = 0;
  let o = lastClose;

  for (let i = 0; i < count; i++) {
    swing = swing * 0.992 + (rand() - 0.5) * volatility * 2.6;
    const target = lastClose * (1 + swing);
    const c = o + (target - o) * 0.3 + o * (rand() - 0.5) * volatility * 0.9;
    // occasional long wicks (cubed random keeps most wicks short)
    const h = Math.max(o, c) * (1 + rand() ** 4 * volatility * 3);
    const l = Math.min(o, c) * (1 - rand() ** 4 * volatility * 3);
    out.push({ t: now - (count - 1 - i) * timeframeMs, o, h, l, c });
    o = c;
  }

  const shift = lastClose - out[out.length - 1].c;
  return out.map((k) => ({ ...k, o: k.o + shift, h: k.h + shift, l: k.l + shift, c: k.c + shift }));
}
