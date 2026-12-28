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
// rokct.ai's register helpers (agent_sdk 1.12.0): the server-side pieces
// auth_sdk's app/(auth)/actions.ts register() carried inline until 1.6.0,
// moved out of auth_sdk with auth 1.7.0 and into this SDK, each as it was:
// the country and currency lookup at the control site's
// control:get_pricing_metadata gateway cmd, the two provisioning calls
// (control:provision_service_subscription for a Service plan,
// control:provision_new_tenant for a tenant plan) under the platform
// administrator's keys, and the plan-catalogue read the auto-login rule
// needs. ./agent-register-provision.ts strings them together. Server code:
// nothing here is reachable from the client-safe register config.
//
// Credentials arrive as values from auth's tenant link
// (loadTenantLink().adminCredentials() - the GlobalSettings row on a
// multi-tenant shell, ROKCT_ADMIN_API_KEY / ROKCT_ADMIN_API_SECRET on a
// single-tenant one) and go out as an explicit Authorization header; no
// key is written down here.

import { hubCall, type HubAnswer } from "@/app/(auth)/agent-hub-call";
import { platformCall } from "@/app/services/base/platform-gateway";
import {
  NOT_OPEN,
  NO_ANSWER,
  NO_PAYMENT_PAGE,
  OUR_FAULT,
} from "@/components/custom/auth/agent-sign-up-refusal";
import { getSubscriptionPlans } from "@/lib/actions/getSubscriptionPlans";
import type { TenantLinkAdmin } from "@/app/(auth)/tenant-link";

// Provisioning creates a control-plane user or makes a business, so it runs
// well past the other calls' 10 to 15 seconds.
export const PROVISIONING_TIMEOUT_MS = 60000;

/** The country the form falls back to when the field is empty, as register() did. */
export const DEFAULT_COUNTRY = "South Africa";
/** The currency when the control site names none. */
export const DEFAULT_CURRENCY = "USD";

/**
 * The control site's gateway cmd for the pricing metadata read. Registered
 * in control's hooks.py override_whitelisted_methods; the target is
 * `allow_guest`, so it goes out without credentials.
 */
export const PRICING_METADATA_CMD = "control:get_pricing_metadata";

/** The pricing read runs before the provisioning call; keep it short. */
export const PRICING_METADATA_TIMEOUT_MS = 10000;

export interface RegisterLocale {
  country: string;
  currency: string;
}

/**
 * Resolve Currency from Country (via Control Site API), through the
 * platform gateway (`platformCall` posts `{cmd, payload}` to
 * PLATFORM_GATEWAY_PATH on `baseUrl`) as a guest read. A failed read keeps
 * the input country and the default currency, as before.
 */
export async function resolveRegisterLocale(
  countryInput: string,
  baseUrl: string | undefined = process.env.ROKCT_BASE_URL,
): Promise<RegisterLocale> {
  let currency = DEFAULT_CURRENCY;
  let country = countryInput;
  try {
    if (baseUrl) {
      const data = await platformCall<{
        currency?: string;
        country_name?: string;
      }>(
        PRICING_METADATA_CMD,
        { country: countryInput },
        {
          baseUrl,
          requireAuth: false,
          timeout: PRICING_METADATA_TIMEOUT_MS,
        },
      );
      if (data) {
        if (data.currency) currency = data.currency;
        if (data.country_name) country = data.country_name; // Normalize Country Name
      }
    }
  } catch (err) {
    console.warn("Failed to resolve currency from country:", err);
  }
  return { country, currency };
}

/** One row of the plan catalogue, as far as the register flow reads it. */
export interface RegisterPlan {
  plan_name: string;
  plan_type?: string | null;
  is_ai?: number | null;
}

/** The catalogue row for `plan`, or null when the read fails or names no such plan. */
export async function lookupPlan(plan: string): Promise<RegisterPlan | null> {
  if (!plan) return null;
  const plansRes = await getSubscriptionPlans();
  if (plansRes.success && plansRes.data) {
    const p = plansRes.data.find((x: RegisterPlan) => x.plan_name === plan);
    return p ?? null;
  }
  return null;
}

/**
 * Whether `plan` is a Service plan - the rule auth-form.tsx used to show the
 * domain field and set its `is_service_plan` flag: the catalogue says
 * "Service", or the name involves hosting (the safe fallback). A flag a
 * form still sends is honoured too.
 */
export function isServicePlan(
  plan: string,
  row: RegisterPlan | null,
  flag?: string,
): boolean {
  if (flag === "on" || flag === "true") return true;
  return (
    row?.plan_type === "Service" || plan.toLowerCase().includes("hosting")
  );
}

/** Whether `row` is an AI plan, the auto-login rule's other input. */
export function isAiPlan(row: RegisterPlan | null): boolean {
  return !!row && row.is_ai === 1;
}

export interface ProvisionInput {
  admin: TenantLinkAdmin;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName: string;
  plan: string;
  currency: string;
  country: string;
  industry: string;
  voucherCode: string | null;
  domain: string | null;
  /** "business" or "life" (Company Subscription profile_type at the hub). */
  profileType: "business" | "life";
  /** What the visitor said yes to when the hub asked first (agent-sign-up-refusal.ts ASKS), comma separated. */
  agreed: string;
  /** The legal texts the form says are accepted, each with its day; "" where the form says nothing of them. */
  terms: string;
}

export type ProvisionResult =
  | {
      ok: true;
      siteName: string | null;
      onboardingToken?: string | null;
      /** A paid plan: the hub holds the sign-up until this checkout is paid (PayFast). */
      payment?: { url: string; fields: Record<string, string> } | null;
      paymentClaim?: string | null;
    }
  | { ok: false; error: string };

/** A paid plan's held sign-up (control payfast_billing): the checkout to post and the browser's claim. */
function paymentFrom(provisionData: unknown): {
  payment?: { url: string; fields: Record<string, string> };
  paymentClaim?: string;
} {
  const d = provisionData && typeof provisionData === "object" ? (provisionData as Record<string, any>) : {};
  const p = d.payment;
  if (d.status !== "payment_required" || !p || typeof p.url !== "string" || typeof d.payment_claim !== "string") return {};
  if (!/^https:\/\//.test(p.url) || !p.fields || typeof p.fields !== "object") return {};
  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries(p.fields)) fields[k] = String(v);
  return { payment: { url: p.url, fields }, paymentClaim: d.payment_claim };
}

/** The hub onboarding session a tenant provisioning answer opens (control#204), when it names one. */
function onboardingTokenFrom(provisionData: unknown): string | null {
  const token =
    provisionData && typeof provisionData === "object"
      ? (provisionData as { onboarding_token?: unknown }).onboarding_token
      : null;
  return typeof token === "string" && token ? token : null;
}

/** The site a provisioning answer names: `site_name`, else the answer itself when it is one. */
function siteFrom(provisionData: unknown): string | null {
  const site =
    provisionData && typeof provisionData === "object"
      ? (provisionData as { site_name?: unknown }).site_name
      : provisionData;
  return typeof site === "string" && site ? site : null;
}

/**
 * Why the hub did not do it, or null when it did (queue item 396). It refuses
 * in two ways: an error with its own sentence (417), or a 200 whose status is
 * "failed" with an alert. Only an answer that says success or names what was
 * made counts as one; anything else is a failure, never a silent "done".
 */
export function refusalIn(answer: HubAnswer): string | null {
  if (!answer.ok) {
    if (answer.status === null) return NO_ANSWER;
    if (answer.status === 417 && answer.said) return answer.said;
    // Our keys, the address or the command are wrong: nobody can sign up until we fix it.
    return answer.status < 500 ? NOT_OPEN : OUR_FAULT;
  }
  const d = answer.data;
  if (typeof d === "string" && d) return null;
  if (!d || typeof d !== "object") return OUR_FAULT;
  const { status, alert, site_name, onboarding_token } = d as Record<string, any>;
  if (status === "success") return null;
  if (status === "payment_required") return paymentFrom(d).payment ? null : NO_PAYMENT_PAGE;
  if (status === undefined && (site_name || onboarding_token)) return null;
  return typeof alert?.message === "string" && alert.message ? alert.message : OUR_FAULT;
}

function authorization(admin: TenantLinkAdmin): Record<string, string> {
  return { Authorization: `token ${admin.apiKey}:${admin.apiSecret}` };
}

/**
 * Method 1: Service Provisioning (Creates Control Plane User). Universal
 * gateway call - the control gateway serves the `control:`-prefixed cmd
 * the control app registers for this provisioning method; the admin
 * credentials go out as an explicit Authorization header (no session
 * exists during registration).
 */
export async function provisionServiceSubscription(
  input: ProvisionInput,
): Promise<ProvisionResult> {
  const answer = await hubCall(
    "control:provision_service_subscription",
    {
      plan: input.plan,
      email: input.email,
      password: input.password,
      first_name: input.firstName,
      last_name: input.lastName,
      company_name: input.companyName,
      currency: input.currency,
      country: input.country,
      industry: input.industry,
      voucher_code: input.voucherCode,
      domain: input.domain,
      lines: 1,
    },
    { headers: authorization(input.admin), timeout: PROVISIONING_TIMEOUT_MS },
  );
  const refused = refusalIn(answer);
  if (refused || !answer.ok) return { ok: false, error: refused ?? OUR_FAULT };
  return { ok: true, siteName: siteFrom(answer.data) };
}

/**
 * Method 2: Tenant Provisioning (Queues Site, User NOT created on Control
 * Plane). Same gateway route as Method 1.
 */
export async function provisionNewTenant(
  input: ProvisionInput,
): Promise<ProvisionResult> {
  const answer = await hubCall(
    "control:provision_new_tenant",
    {
      email: input.email,
      // Required by provision_new_tenant (it seeds the tenant's first
      // user with it); without it Frappe raised a missing-argument
      // TypeError and every tenant-plan sign-up failed.
      password: input.password,
      company_name: input.companyName,
      plan: input.plan,
      first_name: input.firstName,
      last_name: input.lastName,
      currency: input.currency,
      country: input.country,
      industry: input.industry,
      voucher_code: input.voucherCode,
      profile_type: input.profileType,
      agreed: input.agreed,
      terms: input.terms,
    },
    { headers: authorization(input.admin), timeout: PROVISIONING_TIMEOUT_MS },
  );
  const refused = refusalIn(answer);
  if (refused || !answer.ok) return { ok: false, error: refused ?? OUR_FAULT };
  return {
    ok: true,
    siteName: siteFrom(answer.data),
    onboardingToken: onboardingTokenFrom(answer.data),
    ...paymentFrom(answer.data),
  };
}
