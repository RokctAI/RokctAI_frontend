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

// The two-factor code at sign-in, web side (queue item 253). The same
// platform two-factor the Sticks app and auth_sdk's Dart sheet answer
// (Users #200): core pulsar/two_factor_login.py.
//
//   1. api.user.login with a right password, for a user whose role needs a
//      code (and always at the platform address, core platform_site.py),
//      answers "Two-factor code required" with data { two_factor_required,
//      tmp_id, method, setup } and, on the first sign-in, otp_setup_uri (the
//      otpauth:// link for an authenticator app). No token yet.
//   2. api.user.verify_login_otp { tmp_id, otp } answers the usual login
//      reply (access_token "key:secret", refresh_token, user) once the code
//      is right. A wrong code answers "Incorrect verification code" and the
//      same challenge takes another try; an expired challenge, too many
//      wrong codes or a locked account end it (the visitor signs in again).
//
// Pure: no imports, so the node suite runs it staged on its own.
// Why fixed (fixed by Claude Duet, 2026-12-20): without this the web
// sign-in dropped the challenge as a failed login, so no one whose role
// needs a code could sign in to a web app, and the hub's web panel could not
// sign in at the platform address after the switch to one site.

export const LOGIN_CMD = "api.user.login";
export const VERIFY_LOGIN_OTP_CMD = "api.user.verify_login_otp";

/** The one server answer that leaves the challenge open for another code. */
export const WRONG_CODE_MESSAGE = "Incorrect verification code";

/** What the code step needs from a challenge. Never a token. */
export interface TwoFactorChallenge {
  /** The challenge id (core tmp_id); the code is sent with it. */
  challenge: string;
  /** The otpauth:// link on the first sign-in, else null. */
  setupUri: string | null;
}

/** The answer of a finished code check that did not sign in. */
export interface TwoFactorFailure {
  /** True: the same challenge takes another code. False: sign in again. */
  retry: boolean;
  message: string;
}

/** A login reply (after the gateway's envelope) that asks for a code, else null. */
export function readTwoFactorChallenge(result: unknown): TwoFactorChallenge | null {
  if (!result || typeof result !== "object") return null;
  const r = result as { status_code?: unknown; data?: unknown };
  if (Number(r.status_code ?? 200) >= 400) return null;
  const data = r.data as Record<string, unknown> | null | undefined;
  if (!data || typeof data !== "object" || data.two_factor_required !== true) return null;
  const tmpId = data.tmp_id;
  if (typeof tmpId !== "string" || !tmpId.trim()) return null;
  const uri = data.otp_setup_uri;
  return {
    challenge: tmpId,
    setupUri: typeof uri === "string" && uri.startsWith("otpauth://") ? uri : null,
  };
}

/**
 * A verify_login_otp reply that did not sign in: whether the challenge takes
 * another code, and the server's line to show. null when the reply signed in
 * (it carries an access token).
 */
export function readTwoFactorFailure(result: unknown): TwoFactorFailure | null {
  const r = (result && typeof result === "object" ? result : {}) as {
    status_code?: unknown;
    message?: unknown;
    data?: { access_token?: unknown } | null;
  };
  const code = Number(r.status_code ?? 200);
  if (code < 400 && typeof r.data?.access_token === "string" && r.data.access_token) return null;
  const message =
    typeof r.message === "string" && r.message.trim()
      ? r.message.trim()
      : "Login session expired, log in again";
  return { retry: message === WRONG_CODE_MESSAGE, message };
}

/** The key inside a set-up link, for typing into an authenticator app by hand. */
export function setupKeyOf(setupUri: string | null | undefined): string | null {
  if (!setupUri || !setupUri.startsWith("otpauth://")) return null;
  const query = setupUri.split("?")[1] ?? "";
  for (const pair of query.split("&")) {
    const [name, value] = pair.split("=");
    if (name === "secret" && value) {
      const key = decodeURIComponent(value).replace(/\s+/g, "").toUpperCase();
      return /^[A-Z2-7]+=*$/.test(key) ? key : null;
    }
  }
  return null;
}

/** The key in groups of four, as authenticator apps print it. */
export function groupedKey(key: string): string {
  return key.replace(/=+$/, "").match(/.{1,4}/g)?.join(" ") ?? key;
}

/** A typed code, digits only, at most six. */
export function cleanCode(typed: string): string {
  return typed.replace(/\D+/g, "").slice(0, 6);
}
