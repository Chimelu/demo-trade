import type { SessionUser } from '@/features/auth/session';
import { BROKER_LABELS } from '@/features/trade/trade-data';

/** Account name shown in Settings and the Accounts list: the part of the email before the @. */
export const accountName = (a: SessionUser) => a.email.split('@')[0];

/** Stable MT5-style numeric login, derived from the account id. */
export const loginNumber = (id: string) =>
  parseInt(id.replace(/-/g, '').slice(0, 8), 16) % 1_000_000_000;

/** "69184227 - Exness Demo" */
export const accountLine = (a: SessionUser) => `${loginNumber(a.id)} - ${BROKER_LABELS[a.broker]} -MT5Real`;
