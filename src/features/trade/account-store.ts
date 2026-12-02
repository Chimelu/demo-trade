import { useEffect, useSyncExternalStore } from 'react';

import { getSessionUser, onSessionChange } from '@/features/auth/session';
import { api } from '@/lib/api';

import type { Position } from './trade-data';

/** Server-side account (Demotrade-backend). Live figures are derived in use-live-account. */
export type Account = {
  id: string;
  email: string;
  currency: string;
  balance: number;
  leverage: number;
  positions: Position[];
};

type State = {
  account: Account | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
};

let state: State = { account: null, status: 'idle', error: null };
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

// Different user (or signed out): drop the old account; the next screen to subscribe reloads it.
onSessionChange(() => set({ account: null, status: 'idle', error: null }));

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function refreshAccount() {
  const userId = getSessionUser()?.id;
  if (!userId) return;
  set({ status: state.account ? 'ready' : 'loading', error: null });
  try {
    const account = await api<Account>('/api/account');
    // Ignore a late response for a user who has since signed out.
    if (getSessionUser()?.id === userId) set({ account, status: 'ready' });
  } catch (e) {
    if (getSessionUser()?.id === userId) set({ status: 'error', error: (e as Error).message });
  }
}

/** Credits the demo wallet. No bank or payment provider: the server just adds the number. */
export async function topUp(amount: number) {
  const res = await api<{ balance: number }>('/api/wallet/topup', {
    method: 'POST',
    body: { amount },
  });
  if (state.account) set({ account: { ...state.account, balance: res.balance } });
  return res;
}

/** Debits the demo wallet (up to balance minus open-trade margin). */
export async function withdraw(amount: number) {
  const res = await api<{ balance: number }>('/api/wallet/withdraw', {
    method: 'POST',
    body: { amount },
  });
  if (state.account) set({ account: { ...state.account, balance: res.balance } });
  return res;
}

export async function placeTrade(order: {
  symbol: string;
  side: 'buy' | 'sell';
  volume: number;
  price: number;
}) {
  const { position } = await api<{ position: Position }>('/api/trades', {
    method: 'POST',
    body: order,
  });
  if (state.account) {
    set({ account: { ...state.account, positions: [...state.account.positions, position] } });
  }
  return position;
}

export async function closeTrade(id: string, price: number) {
  const res = await api<{ balance: number; trade: { profit: number } }>(`/api/trades/${id}/close`, {
    method: 'POST',
    body: { price },
  });
  if (state.account) {
    set({
      account: {
        ...state.account,
        balance: res.balance,
        positions: state.account.positions.filter((p) => p.id !== id),
      },
    });
  }
  return res;
}

/** Subscribes to the account and loads it on first use. */
export function useAccountState(): State {
  const snapshot = useSyncExternalStore(subscribe, () => state);
  useEffect(() => {
    if (snapshot.status === 'idle') void refreshAccount();
  }, [snapshot.status]);
  return snapshot;
}
