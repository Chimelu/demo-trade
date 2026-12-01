/** Checks signRequest against the official Exness test vector (RFC 8032 test key 1; not a credential). Run: npm run test:signing */
import assert from 'node:assert/strict';

import { loadPrivateKey, signRequest } from './signing.ts';

const headers = signRequest({
  apiKey: 'exnsk-synthetic-example',
  key: loadPrivateKey(
    '9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a',
  ),
  method: 'GET',
  path: '/v1/trading/access-point?account_id=123456',
  timestamp: 1773656070123,
});

assert.equal(
  headers['EXN-SIGN'],
  'l-H_Acia8YoTjKFMg-3fon3NOEX8TalNVA7c01DQ9dHb7pVBJC4y06qC-DbpETzh1KToiOprqEV6uzN3t69ICQ',
);
console.log('signing OK: matches official Exness test vector');
