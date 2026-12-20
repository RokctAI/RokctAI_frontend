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
// Queue item 253: the web sign-in with a two-factor code, end to end over
// the real app/(auth)/auth.ts and app/(auth)/actions.ts. The packages and
// host modules they import are stubs (tests/two-factor-stubs/, loaded with
// --import register.mjs); the platform's replies are shaped as core's
// pulsar/user_api_v16.py gives them. Every host name here is invented.

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';

process.env.ROKCT_BASE_URL = 'https://platform.example.invalid';

const { TwoFactorCodeRejected, TwoFactorRequired } = await import('./auth.ts');
const { login, verifyTwoFactorCode } = await import('./actions.ts');

const g = globalThis as any;
const authorize = (credentials: Record<string, string>) => g.__authConfig.providers[0].authorize(credentials);

const SETUP = 'otpauth://totp/Pulsar:ray%40example.invalid?secret=JBSWY3DPEHPK3PXP&issuer=Pulsar';
const loggedIn = (email: string) => ({
  message: 'Logged In', status_code: 200,
  data: { access_token: 'key1:secret1', refresh_token: 'r1', expires_at: 1,
    user: { email, firstname: 'Ray', role: 'admin' } },
});

let codeRight = true;
let codeReply = 'Incorrect verification code';

function platform({ twoFactor }: { twoFactor: boolean }) {
  g.__calls = [];
  g.__signedIn = undefined;
  g.__requestHeaders = {};
  g.__replies = {
    'api.user.login': ({ usr, pwd }: any) => {
      if (pwd !== 'right-password') return { message: 'Invalid login credentials', status_code: 401 };
      if (!twoFactor) return loggedIn(usr);
      return { message: 'Two-factor code required', status_code: 200,
        data: { two_factor_required: true, tmp_id: 'challenge-1', method: 'OTP App', setup: false,
          otp_setup_uri: SETUP } };
    },
    'api.user.verify_login_otp': ({ tmp_id, otp }: any) => {
      if (tmp_id !== 'challenge-1') return { message: 'Login session expired, log in again', status_code: 401 };
      if (!codeRight || otp !== '123456') return { message: codeReply, status_code: 401 };
      return loggedIn('ray@example.invalid');
    },
    'tenant.api.get_subscription_details': () => ({ plan: 'Ultra (USD)', status: 'Active', is_free_plan: 0 }),
    'api.system.my_sdks': () => ({ sdks: '*' }),
  };
}

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [k, v] of Object.entries(fields)) data.append(k, v);
  return data;
};

beforeEach(() => {
  codeRight = true;
  codeReply = 'Incorrect verification code';
});

describe('a sign-in with no code (today\'s hub)', () => {
  it('signs in as before and asks the platform for nothing new', async () => {
    platform({ twoFactor: false });
    const state = await login({ status: 'idle' }, form({ email: 'ray@example.invalid', password: 'right-password' }));
    assert.equal(state.status, 'success');
    assert.equal(g.__signedIn.apiKey, 'key1');
    assert.equal(g.__signedIn.apiSecret, 'secret1');
    assert.equal(g.__signedIn.plan, 'Ultra');
    assert.deepEqual(g.__calls.map((c: any) => c.cmd),
      ['api.user.login', 'tenant.api.get_subscription_details', 'api.system.my_sdks']);
  });

  it('still refuses a wrong password', async () => {
    platform({ twoFactor: false });
    const state = await login({ status: 'idle' }, form({ email: 'ray@example.invalid', password: 'wrong' }));
    assert.deepEqual(state, { status: 'failed', error: 'Invalid credentials.' });
  });
});

describe('a sign-in that needs a code', () => {
  it('stops after the password with the challenge, and issues nothing', async () => {
    platform({ twoFactor: true });
    const state = await login({ status: 'idle' }, form({ email: 'ray@example.invalid', password: 'right-password' }));
    assert.equal(state.status, 'two_factor');
    assert.deepEqual(state.twoFactor, { challenge: 'challenge-1', setupUri: SETUP, siteName: null });
    assert.equal(g.__signedIn, undefined);
    assert.deepEqual(g.__calls.map((c: any) => c.cmd), ['api.user.login']);
  });

  it('signs in with the right code, with the token the platform gives', async () => {
    platform({ twoFactor: true });
    const state = await verifyTwoFactorCode({ email: 'ray@example.invalid', challenge: 'challenge-1',
      code: '123 456', siteName: null, setupUri: SETUP });
    assert.equal(state.status, 'success');
    const verify = g.__calls[0];
    assert.equal(verify.cmd, 'api.user.verify_login_otp');
    assert.deepEqual(verify.payload, { tmp_id: 'challenge-1', otp: '123456' });
    assert.equal(verify.options.baseUrl, 'https://platform.example.invalid');
    assert.equal(g.__signedIn.email, 'ray@example.invalid');
    assert.equal(g.__signedIn.apiKey, 'key1');
    assert.equal(g.__signedIn.apiSecret, 'secret1');
    // The panel's control calls ride this token ("token key:secret", which
    // Pulsar takes like "Bearer key:secret", core http_api.bearer).
    const sub = g.__calls.find((c: any) => c.cmd === 'tenant.api.get_subscription_details');
    assert.equal(sub.options.headers.Authorization, 'token key1:secret1');
  });

  it('asks again on the same challenge after a wrong code', async () => {
    platform({ twoFactor: true });
    codeRight = false;
    const state = await verifyTwoFactorCode({ email: 'ray@example.invalid', challenge: 'challenge-1',
      code: '000000', siteName: null, setupUri: SETUP });
    assert.equal(state.status, 'two_factor');
    assert.equal(state.error, 'Incorrect verification code');
    assert.deepEqual(state.twoFactor, { challenge: 'challenge-1', setupUri: SETUP, siteName: null });
    assert.equal(g.__signedIn, undefined);
  });

  it('goes back to the password once the challenge is spent', async () => {
    platform({ twoFactor: true });
    codeRight = false;
    codeReply = 'Too many wrong codes, log in again';
    const state = await verifyTwoFactorCode({ email: 'ray@example.invalid', challenge: 'challenge-1',
      code: '000000', siteName: null });
    assert.deepEqual(state, { status: 'failed', error: 'Too many wrong codes, log in again' });
    platform({ twoFactor: true });
    const expired = await verifyTwoFactorCode({ email: 'ray@example.invalid', challenge: 'old',
      code: '123456', siteName: null });
    assert.deepEqual(expired, { status: 'failed', error: 'Login session expired, log in again' });
  });

  it('sends nothing for a code that is not six digits', async () => {
    platform({ twoFactor: true });
    const state = await verifyTwoFactorCode({ email: 'ray@example.invalid', challenge: 'challenge-1',
      code: '12', siteName: null });
    assert.equal(state.status, 'two_factor');
    assert.deepEqual(g.__calls, []);
  });

  it('checks the code at the same site the password went to', async () => {
    platform({ twoFactor: true });
    g.__requestHeaders = { 'x-rokct-tenant-site': 'shop.example.invalid' };
    const state = await login({ status: 'idle' }, form({ email: 'ray@example.invalid', password: 'right-password' }));
    assert.equal(state.twoFactor?.siteName, 'shop.example.invalid');
    assert.equal(g.__calls[0].options.baseUrl, 'https://shop.example.invalid');
    g.__calls = [];
    await verifyTwoFactorCode({ email: 'ray@example.invalid', challenge: 'challenge-1', code: '123456',
      siteName: state.twoFactor!.siteName });
    assert.equal(g.__calls[0].options.baseUrl, 'https://shop.example.invalid');
  });
});

describe('the provider itself', () => {
  it('throws the two-factor answers past its own catch, and keeps them out of the URL code', async () => {
    platform({ twoFactor: true });
    await assert.rejects(authorize({ email: 'ray@example.invalid', password: 'right-password' }), (e: any) => {
      assert.ok(e instanceof TwoFactorRequired);
      assert.equal(e.code, 'two_factor_required');
      assert.ok(!String(e.code).includes('challenge-1'));
      assert.ok(!e.message.includes('challenge-1') && !e.message.includes('otpauth'));
      return true;
    });
    codeRight = false;
    await assert.rejects(authorize({ email: 'ray@example.invalid', two_factor_challenge: 'challenge-1',
      two_factor_code: '000000' }), (e: any) => e instanceof TwoFactorCodeRejected && e.retry === true);
  });

  it('signs in the account the platform names, not the email sent back with the code', async () => {
    platform({ twoFactor: true });
    const user = await authorize({ email: 'someone-else@example.invalid', two_factor_challenge: 'challenge-1',
      two_factor_code: '123456' });
    assert.equal(user.email, 'ray@example.invalid');
    assert.equal(user.id, 'ray@example.invalid');
  });
});
