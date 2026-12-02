import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { getSessionUser, signOut } from '@/features/auth/session';

const API_PORT = 4000;

/**
 * Demotrade backend base URL.
 * EXPO_PUBLIC_API_URL wins; otherwise, in development, reuse the dev server's LAN host
 * (so a physical phone reaches the backend on your Mac), falling back to localhost.
 */
function resolveBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');

  // Only reuse the dev server host when it's a LAN address. With `expo start --tunnel` it's a
  // public tunnel domain that only forwards Metro, not the backend port.
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  const isLanHost = !!host && (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.endsWith('.local'));
  if (isLanHost && Platform.OS !== 'web') return `http://${host}:${API_PORT}`;
  return `http://localhost:${API_PORT}`;
}

export const API_URL = resolveBaseUrl();

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status = 0,
  ) {
    super(message);
  }
}

type Init = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Extra headers, e.g. X-Admin-Key. */
  headers?: Record<string, string>;
};

/** Calls the backend as the signed-in user. A 401 on a user route signs the device out. */
export async function api<T>(path: string, init: Init = {}): Promise<T> {
  const userId = getSessionUser()?.id;
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: init.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(userId ? { 'X-User-Id': userId } : {}),
        ...init.headers,
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new ApiError(`Can't reach the server at ${API_URL}. Is Demotrade-backend running?`);
  }

  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) {
    // The account no longer exists (e.g. database reset): go back to sign in.
    // Only when the request was made as the signed-in user, not e.g. a saved account lookup.
    const actingAs = init.headers?.['X-User-Id'] ?? userId;
    if (res.status === 401 && userId && actingAs === userId && !path.startsWith('/api/admin')) {
      void signOut();
    }
    throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status);
  }
  return data as T;
}
