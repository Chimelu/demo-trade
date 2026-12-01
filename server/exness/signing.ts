/**
 * Exness Trader API request signing (EXN-* headers, Ed25519).
 * Spec: https://www.exness-api.com/authentication/request-signing
 * SERVER-ONLY: the private key must never reach the app bundle.
 */
import { createHash, createPrivateKey, sign, type KeyObject } from 'node:crypto';

const PKCS8_ED25519_PREFIX = Buffer.from('302e020100300506032b657004220420', 'hex');
/** base64url(sha256("")): body_hash for requests without a body. */
export const EMPTY_BODY_HASH = '47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU';

const b64url = (buf: Buffer) => buf.toString('base64url');

/** Exness private key = 128 hex chars: 32-byte seed + 32-byte public key. Also accepts the bare 64-hex seed. */
export function loadPrivateKey(hex: string): KeyObject {
  const clean = hex.trim();
  if (!/^[0-9a-fA-F]{64}([0-9a-fA-F]{64})?$/.test(clean)) {
    throw new Error('EXNESS_SECRET_KEY must be 64 or 128 hex characters');
  }
  const seed = Buffer.from(clean.slice(0, 64), 'hex');
  return createPrivateKey({ key: Buffer.concat([PKCS8_ED25519_PREFIX, seed]), format: 'der', type: 'pkcs8' });
}

export type SignInput = {
  apiKey: string;
  key: KeyObject;
  method: string;
  /** Path + query exactly as sent, e.g. /v1/trading/access-point?account_id=1 */
  path: string;
  body?: string;
  idempotencyKey?: string;
  timestamp?: number;
};

export function signRequest({ apiKey, key, method, path, body, idempotencyKey = '', timestamp = Date.now() }: SignInput) {
  const bodyHash = body ? b64url(createHash('sha256').update(body, 'utf8').digest()) : EMPTY_BODY_HASH;
  // Field order matters: the exact JSON bytes are signed.
  const payload = Buffer.from(
    JSON.stringify({
      api_key: apiKey,
      idempotency_key: idempotencyKey,
      timestamp,
      sign_version: 1,
      method: method.toUpperCase(),
      path,
      body_hash: bodyHash,
    }),
    'utf8',
  );

  return {
    'EXN-API-KEY': apiKey,
    'EXN-IDEMPOTENCY-KEY': idempotencyKey,
    'EXN-TIMESTAMP': String(timestamp),
    'EXN-SIGN-VERSION': '1',
    'EXN-DATA': b64url(payload),
    'EXN-SIGN': b64url(sign(null, payload, key)),
  };
}
