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
// One call to the hub from the sign-up's server actions, keeping what the
// hub said when it refused. platformCall (base_sdk) answers only that a call
// failed; a person signing up needs the hub's own words ("That coupon has
// expired."). Same POST of {cmd, payload} to the same gateway path. Callers:
// ./agent-register-helpers.ts, ./agent-onboarding-pin.ts and
// ./agent-paid-signup.ts. Server code.

import { PLATFORM_GATEWAY_PATH } from "@/app/services/base/platform-gateway";

export type HubAnswer =
  | { ok: true; data: unknown }
  /** The hub answered no; `said` is its sentence, when it gave one a person can read. */
  | { ok: false; status: number; said: string | null }
  /** Nothing came back (no address set, no network, too slow): it may still have done the work. */
  | { ok: false; status: null; said: null };

export async function hubCall(
  cmd: string,
  payload: Record<string, unknown>,
  { headers = {}, timeout = 15000 }: { headers?: Record<string, string>; timeout?: number } = {},
): Promise<HubAnswer> {
  const base = process.env.ROKCT_BASE_URL;
  if (!base) return { ok: false, status: null, said: null };
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}${PLATFORM_GATEWAY_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
      body: JSON.stringify({ cmd, payload }),
      cache: "no-store",
      signal: AbortSignal.timeout(timeout),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      const said = res.status < 500 && typeof body?.error === "string" && body.error ? body.error : null;
      return { ok: false, status: res.status, said };
    }
    const body = await res.json();
    return { ok: true, data: body && typeof body === "object" && "message" in body ? body.message : body?.data };
  } catch (e) {
    console.error(`Hub call failed: ${cmd}`, e);
    return { ok: false, status: null, said: null };
  }
}
