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
"use server";

// The register page's "Verify your email" step, server half. The hub emailed
// a 6-digit code when it opened the onboarding session (control#272
// send_pin); these actions check it and send a new one through the hub's
// guest cmds control:onboarding_state, control:onboarding_verify_pin and
// control:onboarding_resend_pin, or correct the email with
// control:onboarding_change_email. The session is the httpOnly cookie
// ./agent-onboarding-session.ts keeps. Caller:
// components/custom/auth/agent-verify-pin-step.tsx, and on usesticks.com
// components/custom/auth/sticks-email-code-step.tsx.
//
// Through ./agent-hub-call.ts, because the hub's own words ("That code
// isn't right. 2 tries left.") are what the visitor needs to see.

import { signOut } from "@/app/(auth)/auth";
import { hubCall } from "@/app/(auth)/agent-hub-call";
import { readOnboardingToken } from "@/app/(auth)/agent-onboarding-session";

export type PinState =
  | { status: "none" }
  | { status: "verified" }
  /** canChangeEmail: the hub can still move this sign-up to another email. */
  | { status: "waiting"; canChangeEmail: boolean }
  /** bothWork: the code before this one still works too. */
  | { status: "sent"; resendAfter: number; bothWork: boolean }
  | { status: "error"; error: string };

const GENERIC = "We could not reach the sign-up service. Try again in a moment.";

async function hub(cmd: string, payload: Record<string, unknown>): Promise<{ ok: boolean; data?: any; error?: string }> {
  const out = await hubCall(cmd, payload);
  return out.ok ? { ok: true, data: out.data } : { ok: false, error: out.said ?? GENERIC };
}

function sentAnswer(data: any): PinState {
  return { status: "sent", resendAfter: Number(data?.resend_after) || 60, bothWork: data?.both_work === true };
}

/** Whether this visitor has a hub session to verify, and if it is done already. */
export async function onboardingPinState(): Promise<PinState> {
  const token = await readOnboardingToken();
  if (!token) return { status: "none" };
  const out = await hub("control:onboarding_state", { session_token: token });
  if (!out.ok) return { status: "error", error: out.error ?? GENERIC };
  return out.data?.email_verified ? { status: "verified" } : { status: "waiting", canChangeEmail: out.data?.can_change_email === true };
}

export async function verifyOnboardingPin(pin: string): Promise<PinState> {
  const token = await readOnboardingToken();
  if (!token) return { status: "none" };
  const code = (pin || "").replace(/\D/g, "");
  if (code.length !== 6) return { status: "error", error: "Enter the 6-digit code from your email." };
  const out = await hub("control:onboarding_verify_pin", { session_token: token, pin: code });
  if (!out.ok) return { status: "error", error: out.error ?? GENERIC };
  return { status: "verified" };
}

export async function resendOnboardingPin(): Promise<PinState> {
  const token = await readOnboardingToken();
  if (!token) return { status: "none" };
  const out = await hub("control:onboarding_resend_pin", { session_token: token });
  if (!out.ok) return { status: "error", error: out.error ?? GENERIC };
  if (out.data?.verified) return { status: "verified" };
  return sentAnswer(out.data);
}

/** Somebody mistyped their email: the sign-up goes on under this one, and a code goes there. */
export async function changeOnboardingEmail(email: string): Promise<PinState> {
  const token = await readOnboardingToken();
  if (!token) return { status: "none" };
  const out = await hub("control:onboarding_change_email", { session_token: token, email: (email || "").trim() });
  if (!out.ok) return { status: "error", error: out.error ?? GENERIC };
  if (out.data?.verified) return { status: "verified" };
  // This browser may be signed in as the old email, which is no account any more: they log in with the new one.
  await signOut({ redirect: false });
  return sentAnswer(out.data);
}
