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
// Queue item 396: what the sign-up page says when it did not go through, and
// what the page after PayFast knows. Run by tests/test_manifest.py. The hub's
// sentences here are the ones in control fleet/pulsar/lib (provision_tenant.py,
// coupons.py, payfast_billing.py).

import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { paidSignupState } from './agent-paid-signup.ts';
import * as words from './agent-sign-up-refusal.ts';
import { onboardingSession } from './stubs/app/(auth)/agent-onboarding-session.ts';

const { signUpRefusal, fillIn, REFUSED } = words;
const said = (text: string) => {
  const r = signUpRefusal(text);
  return [r.head, fillIn(r.why, r.values), r.next];
};

describe('the reason and the next step', () => {
  it('knows every refusal of the hub and of the site', () => {
    const hub = [
      'A user with this email address already exists.',
      'A customer account with this email address already exists.',
      'This email works at Sticks Platforms. Please sign up with another email.',
      'That coupon code is not valid. Please check it and try again.',
      'That coupon is no longer active.',
      'That coupon has expired.',
      'That coupon has been used up.',
      'This business has already used that coupon.',
      'That coupon does not work for this plan. It works for: Pro, Team.',
      'This plan is by invitation only. Please use the coupon you were given.',
      "Subscription Plan 'Gone' not found.",
      'Password must be at least 8 characters long.',
      'You must provide a valid email address.',
      'Required fields are missing. Please provide plan, email, password, company name, currency, country, and industry.',
      'First name, last name, company name, country, and industry must be non-empty strings.',
      "We can't take payments right now. Please try again in a few minutes.",
      "We could not find room for 'Sunny' right now. Our team has been notified; please try again later.",
      "We could not set up 'Sunny' right now. Please try again later.",
      "We could not start setting up 'sunny.usesticks.com' right now. Please try again later.",
    ];
    const site = [
      'Every account field is required.', 'Could not create user.', 'Please choose a Sticks plan.',
      words.NO_ANSWER, words.OUR_FAULT, words.NOT_OPEN, words.NO_PAYMENT_PAGE, words.NO_NAME, words.NO_PLANS, words.HAS_ACCOUNT,
    ];
    const unknown = signUpRefusal('?').next;
    for (const text of [...hub, ...site]) {
      const r = signUpRefusal(text);
      assert.notEqual(r.next, unknown, text);
      assert.doesNotMatch(fillIn(r.why, r.values), /[{}]/, text);
    }
  });

  it('puts the names in', () => {
    assert.equal(said('That coupon does not work for this plan. It works for: Pro, Team.')[1],
      "That coupon doesn't work on the plan you picked. It works on Pro, Team.");
  });

  it('asks before it goes on, and knows what to send back', () => {
    const name = signUpRefusal("A business called 'Ann's Shop' is already here.");
    assert.deepEqual([name.agree, name.go, fillIn(name.head, name.values)],
      ['same_name', 'Go on with this name', "There's already a business called Ann's Shop"]);
    for (const [price, period] of [['R450', 'month'], ['R1 800.50', 'year']]) {
      const back = signUpRefusal(`You have had your free days. You pay ${price} today, then ${price} a ${period}.`);
      assert.equal(back.agree, 'pay_today');
      assert.equal(back.values.period, period);
      assert.match(fillIn(back.why, back.values), new RegExp(`You pay ${price} now, then ${price} a ${period}\\.$`));
    }
    assert.equal(signUpRefusal('That coupon has expired.').agree, undefined);
  });

  it('does not claim it failed when the work may have been done', () => {
    for (const text of [words.NO_ANSWER, words.OUR_FAULT, '']) assert.notEqual(said(text)[0], REFUSED);
  });

  it('shows words it does not know as they are', () => {
    assert.deepEqual(said('Something new.'), [REFUSED, 'Something new.', 'Check what you typed, then try again.']);
  });
});

describe('the page after PayFast', () => {
  const real = globalThis.fetch;
  const hub = (status: number, message: unknown) => {
    globalThis.fetch = (async () => Response.json({ message }, { status })) as typeof fetch;
  };
  beforeEach(() => {
    process.env.ROKCT_BASE_URL = 'https://control.rokct.invalid';
    onboardingSession.reset();
    onboardingSession.claim = 'claim-1';
  });
  afterEach(() => {
    globalThis.fetch = real;
  });

  it('is told whether PayFast has said it was paid', async () => {
    hub(200, { state: 'Awaiting Payment', email: 'ann@x.invalid' });
    assert.deepEqual(await paidSignupState(), { status: 'waiting', paid: false, email: 'ann@x.invalid', free: false });
    hub(200, { state: 'Paid', email: 'ann@x.invalid' });
    assert.deepEqual(await paidSignupState(), { status: 'waiting', paid: true, email: 'ann@x.invalid', free: false });
    hub(500, null);
    assert.deepEqual(await paidSignupState(), { status: 'waiting', paid: null, email: '', free: false });
  });

  it('is told when the account is late, and keeps the claim so it can go on asking', async () => {
    hub(200, { state: 'Setup Failed', message: 'We could not find room.', email: 'ann@x.invalid' });
    assert.deepEqual(await paidSignupState(), { status: 'failed', email: 'ann@x.invalid', free: false });
    assert.equal(onboardingSession.claim, 'claim-1');
  });

  it('knows a plan with free days, and someone who paid and then cancelled', async () => {
    hub(200, { state: 'Awaiting Payment', email: 'ann@x.invalid', nothing_today: true });
    assert.deepEqual(await paidSignupState(), { status: 'waiting', paid: false, email: 'ann@x.invalid', free: true });
    hub(200, { state: 'Setup Failed', message: 'Your payment was cancelled before your account was made.', nothing_today: false });
    assert.deepEqual(await paidSignupState(), { status: 'withdrawn', free: false });
  });

  it('hands over the session once, and knows a made account without one, and a stopped payment', async () => {
    hub(200, { state: 'Cancelled' });
    assert.deepEqual(await paidSignupState(), { status: 'cancelled' });
    hub(200, { state: 'Provisioning', email: 'ann@x.invalid' });
    assert.deepEqual(await paidSignupState(), { status: 'made' });
    hub(200, { state: 'Provisioning', onboarding_token: 'tok-1', email: 'ann@x.invalid' });
    assert.deepEqual(await paidSignupState(), { status: 'ready', email: 'ann@x.invalid' });
    assert.equal(onboardingSession.token, 'tok-1');
    assert.equal(onboardingSession.claim, null);
  });
});
