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
// Queue item 253: the pure half of the web two-factor sign-in
// (app/(auth)/two-factor.ts), run by tests/test_manifest.py against a staged
// copy under node's own test runner. Replies are shaped as core's
// pulsar/user_api_v16.py and pulsar/two_factor_login.py give them.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  WRONG_CODE_MESSAGE,
  cleanCode,
  groupedKey,
  readTwoFactorChallenge,
  readTwoFactorFailure,
  setupKeyOf,
} from './two-factor.ts';

const SETUP = 'otpauth://totp/Pulsar:ray%40example.invalid?secret=JBSWY3DPEHPK3PXP&issuer=Pulsar&algorithm=SHA1&digits=6&period=30';

describe('readTwoFactorChallenge', () => {
  it('reads the challenge and, on the first sign-in, the set-up link', () => {
    const reply = { message: 'Two-factor code required', status_code: 200,
      data: { two_factor_required: true, tmp_id: 'abc123', method: 'OTP App', setup: false, otp_setup_uri: SETUP } };
    assert.deepEqual(readTwoFactorChallenge(reply), { challenge: 'abc123', setupUri: SETUP });
  });

  it('has no set-up link once the app is set up, and drops a link that is not otpauth', () => {
    assert.deepEqual(readTwoFactorChallenge({ data: { two_factor_required: true, tmp_id: 'x' } }),
      { challenge: 'x', setupUri: null });
    assert.deepEqual(readTwoFactorChallenge({ data: { two_factor_required: true, tmp_id: 'x',
      otp_setup_uri: 'https://elsewhere.invalid/' } }), { challenge: 'x', setupUri: null });
  });

  it('is null for a finished login, a refused one, or a challenge with no id', () => {
    assert.equal(readTwoFactorChallenge({ message: 'Logged In', data: { access_token: 'k:s' } }), null);
    assert.equal(readTwoFactorChallenge({ status_code: 401, data: { two_factor_required: true, tmp_id: 'x' } }), null);
    assert.equal(readTwoFactorChallenge({ data: { two_factor_required: true, tmp_id: '  ' } }), null);
    assert.equal(readTwoFactorChallenge({ data: { two_factor_required: 'yes', tmp_id: 'x' } }), null);
    assert.equal(readTwoFactorChallenge(null), null);
  });
});

describe('readTwoFactorFailure', () => {
  it('is null when the code signed in', () => {
    assert.equal(readTwoFactorFailure({ message: 'Logged In', data: { access_token: 'k:s' } }), null);
  });

  it('keeps the challenge open only for a wrong code', () => {
    assert.deepEqual(readTwoFactorFailure({ message: WRONG_CODE_MESSAGE, status_code: 401 }),
      { retry: true, message: WRONG_CODE_MESSAGE });
    for (const message of ['Login session expired, log in again', 'Too many wrong codes, log in again',
      'Too many wrong codes, try again later']) {
      assert.deepEqual(readTwoFactorFailure({ message, status_code: 401 }), { retry: false, message }, message);
    }
  });

  it('ends the sign-in when the reply says nothing', () => {
    assert.deepEqual(readTwoFactorFailure(undefined), { retry: false, message: 'Login session expired, log in again' });
  });
});

describe('the set-up key and the typed code', () => {
  it('reads the key out of the set-up link, grouped for typing', () => {
    assert.equal(setupKeyOf(SETUP), 'JBSWY3DPEHPK3PXP');
    assert.equal(groupedKey('JBSWY3DPEHPK3PXP'), 'JBSW Y3DP EHPK 3PXP');
    assert.equal(setupKeyOf(null), null);
    assert.equal(setupKeyOf('otpauth://totp/x?issuer=Pulsar'), null);
    assert.equal(setupKeyOf('otpauth://totp/x?secret=not-base32!'), null);
  });

  it('keeps six digits and nothing else', () => {
    assert.equal(cleanCode(' 123 456 '), '123456');
    assert.equal(cleanCode('12a34b5678'), '123456');
    assert.equal(cleanCode(''), '');
  });
});
