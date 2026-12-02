import { useSyncExternalStore } from 'react';

import { getSessionUser, onSessionChange } from '@/features/auth/session';
import { derivFeed } from '@/features/quotes/quote-feed';
import { DERIV_WATCHLIST } from '@/features/quotes/watchlist';

import { INITIAL_PRICES, SYMBOLS } from './trade-data';

/**
 * One shared market for every screen (Trade list, New order sheet), so the price you see when
 * placing a trade is the same one the positions list uses. While anything is subscribed:
 * - Exness symbols random-walk every second (demo market).
 * - Deriv symbols follow the live Deriv feed, but only while a Deriv account is signed in.
 */
const TICK_MS = 1000;

let prices: Record<string, number> = INITIAL_PRICES;
/** Deriv symbols that have had at least one live tick. */
const live = new Set<string>();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
let stopDeriv: (() => void) | null = null;

function emit() {
  listeners.forEach((l) => l());
}

function tick() {
  const next = { ...prices };
  for (const [symbol, spec] of Object.entries(SYMBOLS)) {
    if (spec.broker !== 'exness') continue;
    const steps = Math.round((Math.random() - 0.5) * 6); // -3..3
    next[symbol] = Number((prices[symbol] + steps * spec.tickStep).toFixed(spec.digits));
  }
  prices = next;
  emit();
}

function startDeriv() {
  if (stopDeriv || getSessionUser()?.broker !== 'deriv') return;
  stopDeriv = derivFeed(DERIV_WATCHLIST, (u) => {
    live.add(u.symbol);
    prices = { ...prices, [u.symbol]: u.bid };
    emit();
  });
}

function stopDerivFeed() {
  stopDeriv?.();
  stopDeriv = null;
}

// Switched account: only stream Deriv prices for Deriv accounts.
onSessionChange(() => {
  stopDerivFeed();
  if (listeners.size > 0) startDeriv();
});

function subscribe(listener: () => void) {
  listeners.add(listener);
  timer ??= setInterval(tick, TICK_MS);
  startDeriv();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      if (timer) clearInterval(timer);
      timer = null;
      stopDerivFeed();
    }
  };
}

export function usePrices(): Record<string, number> {
  return useSyncExternalStore(subscribe, () => prices);
}

/** Current price without subscribing (e.g. at the moment an order is sent). */
export const getPrice = (symbol: string) => prices[symbol];

/** False for a Deriv symbol until its first live tick: don't trade at the placeholder price. */
export const isLivePrice = (symbol: string) => SYMBOLS[symbol]?.broker !== 'deriv' || live.has(symbol);
