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
// The host shell's middleware, installed by auth_sdk (NextAuth-gated).
// The default register provisioner (auth_sdk 1.7.0): a generic account on
// the tenant site the request is for, then a sign-in. What the Dart auth
// SDK's AuthRepository does for an app whose home SDK declares nothing:
// the platform's guest `api.user.register_user` (users_sdk's
// `{app_name}.api.user.register_user` key) with the account fields, on
// the site base_sdk resolves for this request - the tenant host's site when
// there is one, else the deployment's configured backend. Nothing is
// provisioned, nobody's administrator keys are involved, and the control
// site is never the target: a registration with no tenant to register on
// fails rather than creating an account at the control plane.

import {
  PlatformGatewayError,
  platformCall,
  resolveTenantBaseUrl,
} from "@/app/services/base/platform-gateway";
import { normalizeSiteUrl, sameSite } from "@/app/services/base/tenant-hosts";
import { controlBaseUrl } from "@/app/services/base/tenant-host-control";

import type {
  RegisterOutcome,
  RegisterProvisioner,
  RegisterSubmission,
} from "./register-provision";

/** The platform's guest sign-up cmd, prefix-free (a tenant manifest key). */
export const REGISTER_USER_CMD = "api.user.register_user";

/** Frappe's duplicate-account answer, as register_user words it. */
const USER_EXISTS_RE = /already (registered|exists)/i;

/**
 * The site a guest sign-up (and its email verification) talks to: the
 * tenant site the request named, else base_sdk's resolved backend - never
 * the control site. `null` with the reason when there is none.
 */
export async function resolveRegisterBaseUrl(
  tenantSite: string | null,
): Promise<{ baseUrl: string } | { baseUrl: null; error: string }> {
  const baseUrl =
    normalizeSiteUrl(tenantSite) ??
    (await resolveTenantBaseUrl({ session: null }));
  if (!baseUrl) return { baseUrl: null, error: "No site to register on." };
  const control = controlBaseUrl();
  if (control && sameSite(baseUrl, control)) {
    return { baseUrl: null, error: "Registration is not offered here." };
  }
  return { baseUrl };
}

const defaultProvisioner: RegisterProvisioner = {
  async provision(submission: RegisterSubmission): Promise<RegisterOutcome> {
    const target = await resolveRegisterBaseUrl(submission.tenantSite);
    if (!target.baseUrl) {
      return { status: "failed", error: "error" in target ? target.error : "No site to register on." };
    }
    const baseUrl = target.baseUrl;

    try {
      const result = await platformCall<{
        status?: boolean | string;
        message?: string;
      }>(
        REGISTER_USER_CMD,
        {
          email: submission.email,
          password: submission.password,
          first_name: submission.firstName,
          last_name: submission.lastName,
          // The role the register link asked for (?role=seller; the
          // register config's app_role field). Absent: a plain account.
          ...(submission.values.app_role
            ? { app_role: submission.values.app_role }
            : {}),
          // Where the visitor came from (1.15.0); a site that does not know
          // the field ignores it.
          ...(submission.source ? { signup_source: JSON.stringify(submission.source) } : {}),
        },
        { baseUrl, session: null, requireAuth: false, throwOnError: true },
      );
      const message = typeof result?.message === "string" ? result.message : "";
      if (result && result.status === false) {
        if (USER_EXISTS_RE.test(message)) return { status: "user_exists" };
        return { status: "failed", error: message || "Could not create account." };
      }
      return {
        status: "success",
        siteName: submission.tenantSite,
        signIn: {
          email: submission.email,
          password: submission.password,
          siteName: submission.tenantSite,
        },
        // register_user emails a 6-digit code and api.user.login answers
        // 403 "Account not verified" until it is entered, so the sign-in
        // above fails until the register page's code step has run.
        verifyEmail: true,
        message: message || undefined,
      };
    } catch (e) {
      if (e instanceof PlatformGatewayError && e.reason === "http_error") {
        if (e.status === 409) return { status: "user_exists" };
        return { status: "failed", error: "Could not create account." };
      }
      console.error("[auth] register_user failed:", e);
      return { status: "failed", error: "Could not reach the site." };
    }
  },
};

export default defaultProvisioner;
