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

// usesticks.com sign-in, drawn as Ray approved it (render
// site-login-page.png, 2026-12-14): the Sticks header, then on the plain
// paper page a "Sign in" title, "Your Sticks are waiting.", Email,
// Password, a full-width Sign in pill, "Forgot password?" on the left and
// "New here? Sign up" on the right. No card, no logo. Installed by the
// Sticks block over auth_sdk's login view; auth_sdk's page, login action
// and session stay as they are.

"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { login, type ActionState } from "@/app/(auth)/actions";
import { withReturnPath } from "@/app/(auth)/return-to";
import { SiteShell } from "@/components/custom/site-shell";
import { tx } from "@/app/lib/i18n/phrases";

export function LoginView({ next = null }: { next?: string | null } = {}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [state, formAction, pending] = useActionState<ActionState, FormData>(login, { status: "idle" });

  useEffect(() => {
    if (state.status === "success") {
      if (next) router.replace(next);
      else router.refresh();
    }
  }, [state, next, router]);

  return (
    <SiteShell>
      <div className="sx-split">
      <div className="sx-split-copy">
        <p className="sx-auth-kicker">{tx("Sign in")}</p>
        <h1 className="sx-auth-h">{tx("Your Sticks are waiting for you.")}</h1>
      </div>
      <form
        className="sx-auth-form"
        action={(fd) => {
          setEmail(String(fd.get("email") ?? ""));
          formAction(fd);
        }}
      >
        <label className="sx-field">
          <span>{tx("Email")}</span>
          <input name="email" type="email" autoComplete="email" required defaultValue={email} />
        </label>
        <label className="sx-field">
          <span>{tx("Password")}</span>
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <button className="sx-submit" type="submit" disabled={pending}>
          {tx("Sign in")}
        </button>
        {state.status === "failed" && <p className="sx-error" role="alert">{tx("That email and password don't match.")}</p>}
        <div className="sx-auth-links">
          <a href="/forgot-password">{tx("Forgot password?")}</a>
          <span>
            {tx("New here?")} <a href={withReturnPath("/register", next)}>{tx("Sign up")}</a>
          </span>
        </div>
      </form>
      </div>
    </SiteShell>
  );
}
