import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { api } from '@/lib/api';

/**
 * Admin calls carry X-Admin-Key (ADMIN_KEY in the backend's .env). The key is kept on this
 * device after the first successful unlock; "Lock" forgets it.
 */
const KEY_STORAGE = 'demotrade.adminKey';

export type Side = 'buy' | 'sell';

export type AdminUser = {
  id: string;
  email: string;
  currency: string;
  balance: number;
  leverage: number;
  createdAt: string;
};

export type AdminPosition = {
  id: string;
  userId: string;
  symbol: string;
  side: Side;
  volume: number;
  openPrice: number;
  margin: number;
  openedAt: string;
};

export type AdminTrade = {
  id: string;
  userId: string;
  symbol: string;
  side: Side;
  volume: number;
  openPrice: number;
  closePrice: number;
  profit: number;
  openedAt: string;
  closedAt: string;
};

export type UserDetail = {
  user: AdminUser;
  positions: AdminPosition[];
  history: AdminTrade[];
};

// ---------- tiny store: admin key + the user currently being edited ----------

type State = { key: string | null; keyLoaded: boolean; detail: UserDetail | null };
let state: State = { key: null, keyLoaded: false, detail: null };
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useAdminState = () => useSyncExternalStore(subscribe, () => state);

export async function loadAdminKey() {
  if (state.keyLoaded) return;
  set({ key: await AsyncStorage.getItem(KEY_STORAGE), keyLoaded: true });
}

/** Checks the key against the server before saving it. Throws on a wrong key. */
export async function unlockAdmin(key: string) {
  await api('/api/admin/users', { headers: { 'X-Admin-Key': key } });
  await AsyncStorage.setItem(KEY_STORAGE, key);
  set({ key });
}

export async function lockAdmin() {
  await AsyncStorage.removeItem(KEY_STORAGE);
  set({ key: null, detail: null });
}

function adminApi<T>(path: string, init: Parameters<typeof api>[1] = {}) {
  return api<T>(`/api/admin${path}`, {
    ...init,
    headers: { 'X-Admin-Key': state.key ?? '' },
  }).catch(async (e) => {
    if (e.status === 401) await lockAdmin(); // key changed on the server
    throw e;
  });
}

// ---------- endpoints ----------

export const listUsers = (search: string) =>
  adminApi<{ users: AdminUser[] }>(`/users?search=${encodeURIComponent(search)}`);

/** Loads one user's positions + history into the store so the edit screens can read them. */
export async function loadUserDetail(userId: string) {
  const detail = await adminApi<UserDetail>(`/users/${userId}`);
  set({ detail });
  return detail;
}

const reload = () => (state.detail ? loadUserDetail(state.detail.user.id) : undefined);

export type PositionInput = Pick<AdminPosition, 'symbol' | 'side' | 'volume' | 'openPrice'>;

export async function updatePosition(id: string, body: Partial<PositionInput>) {
  await adminApi(`/positions/${id}`, { method: 'PATCH', body });
  await reload();
}

export async function deletePosition(id: string) {
  await adminApi(`/positions/${id}`, { method: 'DELETE' });
  await reload();
}

export type TradeInput = Pick<
  AdminTrade,
  'symbol' | 'side' | 'volume' | 'openPrice' | 'closePrice'
> & {
  /** Omit to let the server compute it from the prices. */
  profit?: number;
  closedAt?: string;
  /** Default true: move the user's balance with the change in profit. */
  adjustBalance: boolean;
};

export async function addTrade(userId: string, body: TradeInput) {
  await adminApi(`/users/${userId}/history`, { method: 'POST', body });
  await reload();
}

export async function updateTrade(id: string, body: Partial<TradeInput>) {
  await adminApi(`/history/${id}`, { method: 'PATCH', body });
  await reload();
}

export async function deleteTrade(id: string, adjustBalance: boolean) {
  await adminApi(`/history/${id}?adjustBalance=${adjustBalance}`, { method: 'DELETE' });
  await reload();
}
