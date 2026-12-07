/*
 * Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, version 3.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */
// auth_sdk 1.15.0: where a visitor came from. Run by tests/test_manifest.py
// against a staged copy of app/(auth)/signup-source.ts under node's own test
// runner. Every host name here is invented.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  decodeSource,
  encodeSource,
  sourceCookieHeader,
  sourceFromRequest,
  SIGNUP_SOURCE_COOKIE,
} from './signup-source.ts';

const NOW = new Date('2026-12-07T08:30:00Z');

test('records the landing page, an outside referrer and utm tags', () => {
  const src = sourceFromRequest(
    new URL('https://front.example.test/pricing?utm_source=fb&utm_campaign=dec&x=1'),
    'https://social.example.test/post/9?ref=a',
    NOW,
  );
  assert.deepEqual(src, {
    landing: 'front.example.test/pricing',
    referrer: 'social.example.test/post/9',
    utm: { utm_source: 'fb', utm_campaign: 'dec' },
    at: NOW.toISOString(),
  });
});

test('a same-site referrer and a bad referrer are not kept', () => {
  assert.equal(sourceFromRequest(new URL('https://a.example.test/'), 'https://a.example.test/x', NOW).referrer, undefined);
  assert.equal(sourceFromRequest(new URL('https://a.example.test/'), 'not a url', NOW).referrer, undefined);
});

test('the cookie value round-trips and a foreign value is refused', () => {
  const src = sourceFromRequest(new URL('https://a.example.test/p?utm_medium=ad'), null, NOW);
  assert.deepEqual(decodeSource(encodeSource(src)), src);
  assert.equal(decodeSource('%7Bbad'), null);
  assert.equal(decodeSource(encodeURIComponent('{"landing":5}')), null);
  assert.equal(decodeSource(undefined), null);
});

test('the Set-Cookie header is first-party, http-only and secure on https', () => {
  const h = sourceCookieHeader(sourceFromRequest(new URL('https://a.example.test/'), null, NOW), true);
  assert.ok(h.startsWith(SIGNUP_SOURCE_COOKIE + '='));
  assert.match(h, /; Path=\/; Max-Age=7776000; SameSite=Lax; HttpOnly; Secure$/);
});
