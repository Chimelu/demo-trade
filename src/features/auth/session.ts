import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import type { Broker } from '@/features/trade/trade-data';

/**
 * Signed-in user, persisted on the device. Accounts are email-only (no password), so the
 * stored id identifies the user to the backend but isn't a secret worth protecting.
 */
export type SessionUser = { id: string; email: string; broker: Broker };

/** Sessions saved before account types existed are Exness accounts. */
const withBroker = (u: SessionUser): SessionUser => ({ ...u, broker: u.broker ?? 'exness' });

type State = {
  ready: boolean;
  user: SessionUser | null;
  /** Every account signed in on this device (MT5 "Accounts" list), most recent first. */
  saved: SessionUser[];
};

const KEY = 'demotrade.session';
const SAVED_KEY = 'demotrade.accounts';
let state: State = { ready: false, user: null, saved: [] };
const listeners = new Set<() => void>();
const sessionChangeHandlers = new Set<() => void>();

function set(patch: Partial<State>) {
  const next = { ...state, ...patch };
  const userChanged = next.user?.id !== state.user?.id;
  state = next;
  listeners.forEach((l) => l());
  if (userChanged) sessionChangeHandlers.forEach((h) => h());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Lets stores that cache per-user data (account, history) reset on sign in / out. */
export function onSessionChange(handler: () => void) {
  sessionChangeHandlers.add(handler);
}

export const getSessionUser = () => state.user;

/** Account type of the signed-in user (Exness when signed out). */
export function useBroker(): Broker {
  return useSyncExternalStore(subscribe, () => state.user?.broker ?? 'exness');
}

async function writeSaved(saved: SessionUser[]) {
  set({ saved });
  await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(saved));
}

/** Reads the saved session and account list once at startup. */
export async function loadSession() {
  if (state.ready) return;
  try {
    const [raw, rawSaved] = await Promise.all([
      AsyncStorage.getItem(KEY),
      AsyncStorage.getItem(SAVED_KEY),
    ]);
    const user = raw ? withBroker(JSON.parse(raw) as SessionUser) : null;
    let saved = rawSaved ? (JSON.parse(rawSaved) as SessionUser[]).map(withBroker) : [];
    // Sessions from before the account list existed: remember the current user too.
    if (user && !saved.some((a) => a.id === user.id)) saved = [user, ...saved];
    set({ ready: true, user, saved });
  } catch {
    set({ ready: true, user: null, saved: [] });
  }
}

/** Signs in (or switches to) `user` and keeps it in the device's account list. */
export async function saveSession(user: SessionUser) {
  await AsyncStorage.setItem(KEY, JSON.stringify(user));
  set({ ready: true, user });
  await writeSaved([user, ...state.saved.filter((a) => a.id !== user.id)]);
}

/** Signs out but keeps the account in the list, like MT5. */
export async function signOut() {
  await AsyncStorage.removeItem(KEY);
  set({ ready: true, user: null });
}

/** Forgets a saved account on this device (the backend account is untouched). */
export async function removeSavedAccount(id: string) {
  await writeSaved(state.saved.filter((a) => a.id !== id));
}

export function useSession(): State {
  return useSyncExternalStore(subscribe, () => state);
}
