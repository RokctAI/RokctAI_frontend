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
// agent_sdk 1.12.0: rokct.ai's register provisioner. Run by
// tests/test_manifest.py against staged copies of
// app/(auth)/agent-register-provision.ts and
// app/(auth)/agent-register-helpers.ts, with auth_sdk's tenant link and
// base_sdk's gateway replaced by tests/stubs, under node's own test runner.

import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import provisioner from './agent-register-provision.ts';
import {
  DEFAULT_COUNTRY,
  DEFAULT_CURRENCY,
  PRICING_METADATA_CMD,
  PROVISIONING_TIMEOUT_MS,
  isAiPlan,
  isServicePlan,
} from './agent-register-helpers.ts';
import { admin } from './stubs/app/(auth)/tenant-link.ts';
import {
  PlatformGatewayError,
  gateway,
} from './stubs/app/services/base/platform-gateway.ts';
import { catalogue } from './stubs/lib/actions/getSubscriptionPlans.ts';
import { onboardingSession } from './stubs/app/(auth)/agent-onboarding-session.ts';

const CONTROL = 'https://control.rokct.invalid';
const ADMIN = { apiKey: 'test-key', apiSecret: 'test-secret' };

const submission = (values: Record<string, string>) => ({
  email: 'owner@rokct.invalid',
  password: 'pw-for-test',
  firstName: 'First',
  lastName: 'Last',
  values: {
    plan: 'Team',
    industry: 'Retail',
    company_name: 'A Company',
    country: 'Kenya',
    ...values,
  },
  tenantSite: null,
});

const plans = (...rows: Record<string, unknown>[]) => {
  catalogue.answer = { success: true, data: rows };
};

type Call = (typeof gateway.calls)[number];

/** The provisioning answer; a test replaces it. Pricing reads are answered separately. */
let provisionAnswer: (call: Call) => unknown = () => null;
let pricingAnswer: { currency?: string; country_name?: string } | null = null;

/** A pricing-metadata answer, or (null) a failed read. */
function pricing(answer: { currency?: string; country_name?: string } | null) {
  pricingAnswer = answer;
}

/** The pricing reads, which ride the gateway as control:get_pricing_metadata. */
const pricingCalls = () => gateway.calls.filter((c) => c.cmd === PRICING_METADATA_CMD);
/** Every other gateway call: the provisioning ones. */
const provisionCalls = () => gateway.calls.filter((c) => c.cmd !== PRICING_METADATA_CMD);

const silenced = async <T>(fn: () => Promise<T>): Promise<T> => {
  const error = console.error;
  const warn = console.warn;
  console.error = () => {};
  console.warn = () => {};
  try {
    return await fn();
  } finally {
    console.error = error;
    console.warn = warn;
  }
};

describe('the provisioner', () => {
  beforeEach(() => {
    process.env.ROKCT_BASE_URL = CONTROL;
    admin.answer = ADMIN;
    gateway.reset();
    onboardingSession.reset();
    provisionAnswer = () => ({ site_name: 'a-company.rokct.invalid' });
    gateway.answer = (call) => {
      if (call.cmd !== PRICING_METADATA_CMD) return provisionAnswer(call);
      if (!pricingAnswer) throw new PlatformGatewayError('network_error');
      return pricingAnswer;
    };
    plans({ plan_name: 'Team', plan_type: 'Tenant', is_ai: 1 });
    pricing({ currency: 'KES', country_name: 'Kenya' });
  });
  afterEach(() => {
    gateway.reset();
  });

  it('is the module\'s default export', () => {
    assert.equal(typeof provisioner.provision, 'function');
  });

  it('stops without an administrator, calling nothing', async () => {
    admin.answer = null;
    const outcome = await provisioner.provision(submission({}));
    assert.deepEqual(outcome, {
      status: 'failed',
      error: 'System not initialized. Administrator must login first.',
    });
    assert.deepEqual(provisionCalls(), []);
  });

  it('stops without ROKCT_BASE_URL', async () => {
    delete process.env.ROKCT_BASE_URL;
    const outcome = await silenced(() => provisioner.provision(submission({})));
    assert.deepEqual(outcome, { status: 'failed', error: 'Could not create user.' });
    assert.deepEqual(provisionCalls(), []);
  });

  it('resolves country and currency at the control site\'s get_pricing_metadata', async () => {
    pricing({ currency: 'KES', country_name: 'Kenya' });
    await provisioner.provision(submission({ country: 'kenya' }));
    const reads = pricingCalls();
    assert.equal(reads.length, 1);
    assert.deepEqual(reads[0].payload, { country: 'kenya' });
    // A guest read through the gateway at the control site, no raw fetch.
    assert.equal(reads[0].options?.baseUrl, CONTROL);
    assert.equal(reads[0].options?.requireAuth, false);
    const payload = provisionCalls()[0].payload as Record<string, unknown>;
    assert.equal(payload.currency, 'KES');
    assert.equal(payload.country, 'Kenya');
  });

  it('keeps the input country and the default currency when that read fails', async () => {
    pricing(null);
    await silenced(() => provisioner.provision(submission({ country: 'Kenya' })));
    const payload = provisionCalls()[0].payload as Record<string, unknown>;
    assert.equal(payload.currency, DEFAULT_CURRENCY);
    assert.equal(DEFAULT_CURRENCY, 'USD');
    assert.equal(payload.country, 'Kenya');
  });

  it('falls back to South Africa when the form named no country', async () => {
    pricing(null);
    await silenced(() => provisioner.provision(submission({ country: '' })));
    assert.equal(DEFAULT_COUNTRY, 'South Africa');
    assert.deepEqual(pricingCalls()[0].payload, { country: 'South Africa' });
    assert.equal((provisionCalls()[0].payload as Record<string, unknown>).country, 'South Africa');
  });

  it('provisions a tenant plan at control:provision_new_tenant under the administrator', async () => {
    const outcome = await provisioner.provision(
      submission({ voucher_code: 'V1', domain: 'ignored.rokct.invalid' }),
    );
    assert.equal(provisionCalls().length, 1);
    const [call] = provisionCalls();
    assert.equal(call.cmd, 'control:provision_new_tenant');
    assert.deepEqual(call.payload, {
      email: 'owner@rokct.invalid',
      password: 'pw-for-test',
      company_name: 'A Company',
      plan: 'Team',
      first_name: 'First',
      last_name: 'Last',
      currency: 'KES',
      country: 'Kenya',
      industry: 'Retail',
      voucher_code: 'V1',
      profile_type: 'business',
    });
    assert.deepEqual(call.options, {
      baseUrl: CONTROL,
      headers: { Authorization: `token ${ADMIN.apiKey}:${ADMIN.apiSecret}` },
      throwOnError: true,
      timeout: PROVISIONING_TIMEOUT_MS,
    });
    assert.equal(PROVISIONING_TIMEOUT_MS, 60000);
    assert.equal(outcome.status, 'success');
    if (outcome.status !== 'success') return;
    assert.equal(outcome.siteName, 'a-company.rokct.invalid');
  });

  it('names a life account after the person, industry Personal, and tells the hub', async () => {
    await provisioner.provision(
      submission({ profile_type: 'life', company_name: '', industry: '' }),
    );
    const payload = provisionCalls()[0].payload as Record<string, unknown>;
    assert.equal(payload.company_name, 'First Last');
    assert.equal(payload.industry, 'Personal');
    assert.equal(payload.profile_type, 'life');
  });

  it('keeps the hub onboarding session a tenant sign-up opened, for the email PIN step', async () => {
    provisionAnswer = () => ({ site_name: 'a-company.rokct.invalid', onboarding_token: 'tok-1' });
    const outcome = await provisioner.provision(submission({}));
    assert.equal(outcome.status, 'success');
    assert.equal(onboardingSession.token, 'tok-1');
  });

  it('sends a paid plan to the checkout first and keeps the claim, making nothing yet', async () => {
    provisionAnswer = () => ({
      status: 'payment_required',
      payment: { url: 'https://www.payfast.co.za/eng/process', fields: { m_payment_id: 'pf-1', amount: '299.00' } },
      payment_claim: 'claim-1',
    });
    const outcome = await provisioner.provision(submission({}));
    assert.equal(outcome.status, 'payment');
    if (outcome.status !== 'payment') return;
    assert.equal(outcome.payment.url, 'https://www.payfast.co.za/eng/process');
    assert.equal(outcome.payment.fields.m_payment_id, 'pf-1');
    assert.equal(onboardingSession.claim, 'claim-1');
    assert.equal(onboardingSession.token, null);
  });

  it('ignores a checkout that is not https', async () => {
    provisionAnswer = () => ({
      status: 'payment_required',
      payment: { url: 'http://evil.invalid/x', fields: {} },
      payment_claim: 'claim-2',
    });
    const outcome = await provisioner.provision(submission({}));
    assert.notEqual(outcome.status, 'payment');
    assert.equal(onboardingSession.claim, null);
  });

  it('keeps no onboarding session when the hub opened none', async () => {
    await provisioner.provision(submission({}));
    assert.equal(onboardingSession.token, null);
  });

  it('signs a tenant AI plan in as an onboarding login', async () => {
    const outcome = await provisioner.provision(submission({}));
    assert.equal(outcome.status, 'success');
    if (outcome.status !== 'success') return;
    assert.deepEqual(outcome.signIn, {
      email: 'owner@rokct.invalid',
      password: 'pw-for-test',
      extra: { is_onboarding: 'true' },
    });
  });

  it('leaves a tenant non-AI plan signed out until the site is ready', async () => {
    plans({ plan_name: 'Team', plan_type: 'Tenant', is_ai: 0 });
    const outcome = await provisioner.provision(submission({}));
    assert.equal(outcome.status, 'success');
    if (outcome.status !== 'success') return;
    assert.equal(outcome.signIn, false);
    assert.equal(outcome.siteName, 'a-company.rokct.invalid');
  });

  it('provisions a Service plan at control:provision_service_subscription with the domain and signs in', async () => {
    plans({ plan_name: 'Hosted', plan_type: 'Service', is_ai: 0 });
    const outcome = await provisioner.provision(
      submission({ plan: 'Hosted', domain: 'shop.rokct.invalid' }),
    );
    const [call] = provisionCalls();
    assert.equal(call.cmd, 'control:provision_service_subscription');
    assert.deepEqual(call.payload, {
      plan: 'Hosted',
      email: 'owner@rokct.invalid',
      password: 'pw-for-test',
      first_name: 'First',
      last_name: 'Last',
      company_name: 'A Company',
      currency: 'KES',
      country: 'Kenya',
      industry: 'Retail',
      voucher_code: null,
      domain: 'shop.rokct.invalid',
      lines: 1,
    });
    assert.equal(outcome.status, 'success');
    if (outcome.status !== 'success') return;
    assert.deepEqual(outcome.signIn, { email: 'owner@rokct.invalid', password: 'pw-for-test' });
  });

  it('never names a site on the sign-in, as the old login parameters named none', async () => {
    const outcome = await provisioner.provision(submission({}));
    assert.equal(outcome.status, 'success');
    if (outcome.status !== 'success' || !outcome.signIn) return;
    assert.equal('siteName' in outcome.signIn, false);
  });

  it('provisions nothing without a company name', async () => {
    plans({ plan_name: 'Team', plan_type: 'Tenant', is_ai: 1 });
    const outcome = await provisioner.provision(submission({ company_name: '' }));
    assert.deepEqual(provisionCalls(), []);
    assert.equal(outcome.status, 'success');
    if (outcome.status !== 'success') return;
    assert.equal(outcome.siteName, null);
  });

  it('reports a non-2xx answer as the provisioning failure', async () => {
    provisionAnswer = () => {
      throw new PlatformGatewayError('http_error', 500);
    };
    assert.deepEqual(await provisioner.provision(submission({})), {
      status: 'failed',
      error: 'Tenant Provisioning failed',
    });
    plans({ plan_name: 'Hosted', plan_type: 'Service' });
    assert.deepEqual(await provisioner.provision(submission({ plan: 'Hosted' })), {
      status: 'failed',
      error: 'Service Provisioning failed',
    });
  });

  it('reports any other provisioning error as an exception', async () => {
    provisionAnswer = () => {
      throw new PlatformGatewayError('timeout');
    };
    const outcome = await silenced(() => provisioner.provision(submission({})));
    assert.deepEqual(outcome, {
      status: 'failed',
      error: 'Provisioning exception occurred.',
    });
  });

  it('takes a bare string answer as the site name', async () => {
    provisionAnswer = () => 'bare.rokct.invalid';
    const outcome = await provisioner.provision(submission({}));
    assert.equal(outcome.status, 'success');
    if (outcome.status !== 'success') return;
    assert.equal(outcome.siteName, 'bare.rokct.invalid');
  });
});

describe('the plan rules', () => {
  it('a Service plan is one the catalogue calls Service, or a name involving hosting', () => {
    assert.equal(isServicePlan('Hosted', { plan_name: 'Hosted', plan_type: 'Service' }), true);
    assert.equal(isServicePlan('Team', { plan_name: 'Team', plan_type: 'Tenant' }), false);
    assert.equal(isServicePlan('Web Hosting Basic', null), true);
    assert.equal(isServicePlan('Team', null), false);
    // A flag a form still sends is honoured.
    assert.equal(isServicePlan('Team', null, 'on'), true);
    assert.equal(isServicePlan('Team', null, 'true'), true);
    assert.equal(isServicePlan('Team', null, ''), false);
  });

  it('an AI plan is one whose is_ai is 1', () => {
    assert.equal(isAiPlan({ plan_name: 'Team', is_ai: 1 }), true);
    assert.equal(isAiPlan({ plan_name: 'Team', is_ai: 0 }), false);
    assert.equal(isAiPlan({ plan_name: 'Team' }), false);
    assert.equal(isAiPlan(null), false);
  });
});
