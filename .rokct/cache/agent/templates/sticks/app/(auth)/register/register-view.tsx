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

// usesticks.com sign-up, drawn as Ray approved it (renders
// site-register-business.png and site-register-personal.png, 2026-12-14;
// "plans should not show like that in signup. should be like dropdown",
// "plan had price in dropdown"): the Sticks header, a "Sign up" title and
// "Pick a plan, make an account. You can change plan later.", then the
// Business | Personal pill (Business selected), Plan as one dropdown
// (preselected from ?plan=) with each plan's price ("Pro · $20 a month") on
// Personal and the plan's name only on Business, where Company name shares
// its row (queue 80),
// Company name (Business only; Ray 2026-12-15: Personal says nothing more),
// Name, Email, Password, a full-width "Create account" pill
// and "Have an account? Sign in". Under Password, "Have a coupon?" opens a
// Coupon code box (Ray 2026-12-19: coupons from the hub's super admin give
// free access to chosen plans); a ?coupon= link opens it already filled.
// Installed by the Sticks block over
// auth_sdk's register view; auth_sdk's page and register action stay, and
// the config's post-account steps (the hub's email code) run after it.

"use client";

import { useActionState, useEffect, useState, type ComponentType } from "react";
import { useRouter } from "next/navigation";

import { register, type ActionState } from "@/app/(auth)/actions";
import { withReturnPath } from "@/app/(auth)/return-to";
import {
  loadRegisterConfig,
  type RegisterCopy,
  type RegisterField,
  type RegisterStepProps,
} from "@/components/custom/auth/register-registry";
import { SiteShell } from "@/components/custom/site-shell";
import { sticksPlanChoices, type SticksPlanChoice } from "@/app/(auth)/sticks-register-actions";
import { tx } from "@/app/lib/i18n/phrases";
import { useVisitorCountry } from "@/components/custom/landing/sticks-landing.client";
import type { PriceRates } from "@/components/custom/landing/sticks-sources";

/**
 * The price as the landing's PlanPrice shows it: a USD plan in the visitor's currency, whole units.
 * withPrice false (Business sign-up, where Plan shares its row with Company name; Ray 2026-12-15,
 * queue 80): the plan's name only, so the row has room for the company.
 */
export function planLabel(p: SticksPlanChoice, rates: PriceRates, code: string, withPrice = true): string {
  if (!withPrice) return p.name;
  if (!(p.cost > 0)) return p.name.toLowerCase() === "free" ? p.name : `${p.name} · ${tx("Free")}`;
  const local = p.currency === "USD" ? rates[code] : undefined;
  const amount = local ? Math.round(p.cost * local.fromUsd) : p.cost;
  const shown = local ? local.currency : p.currency;
  const money = new Intl.NumberFormat("en-ZA", { style: "currency", currency: shown, maximumFractionDigits: 0 }).format(amount);
  return `${p.name} · ${money} ${tx("a month")}`;
}

export interface RegisterViewProps {
  copy: Required<RegisterCopy>;
  fields: RegisterField[];
  hasSteps: boolean;
  prefilled: Record<string, string | null>;
  /** The Sticks plans with prices, read on the server by this block's page.tsx. */
  plans?: SticksPlanChoice[];
  /** The landing's price rates and the edge's country, for planLabel. */
  rates?: PriceRates;
  country?: string;
  next?: string | null;
}

/** "Thandi Nkosi" -> first "Thandi", last "Nkosi"; one word is both (the hub needs a last name). */
export function splitName(full: string): { first: string; last: string } {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { first: "", last: "" };
  if (parts.length === 1) return { first: parts[0], last: parts[0] };
  return { first: parts[0], last: parts.slice(1).join(" ") };
}

export function RegisterView({ copy, prefilled, plans: initialPlans = [], rates = {}, country = "", next = null }: RegisterViewProps) {
  const code = useVisitorCountry(country);
  const router = useRouter();
  const [kind, setKind] = useState<"business" | "life">("business");
  const [plans, setPlans] = useState<SticksPlanChoice[]>(initialPlans);
  const [plan, setPlan] = useState(() => {
    const asked = prefilled.plan ?? "";
    if (asked && initialPlans.some((c) => c.name === asked)) return asked;
    return initialPlans.find((c) => c.name === "Pro")?.name ?? (initialPlans[0]?.name ?? asked);
  });
  const [email, setEmail] = useState("");
  const [coupon, setCoupon] = useState(() => (prefilled.voucher_code ?? "").toUpperCase());
  const [couponOpen, setCouponOpen] = useState(() => Boolean(prefilled.voucher_code));
  const [Step, setStep] = useState<ComponentType<RegisterStepProps> | null>(null);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(register, { status: "idle" });

  // Only when the server could not read the hub: ask once more from here.
  useEffect(() => {
    if (initialPlans.length > 0) return;
    sticksPlanChoices().then((list) => {
      setPlans(list);
      setPlan((p) => (p && list.some((c) => c.name === p) ? p : (list[0]?.name ?? "")));
    });
  }, [initialPlans.length]);

  const done = state.status === "success";
  useEffect(() => {
    if (!done) return;
    loadRegisterConfig().then(async (config) => {
      const first = config.steps[0];
      if (first) {
        const Loaded = (await first.load()).default;
        setStep(() => Loaded);
      }
      else if (next) router.replace(next);
      else router.refresh();
    });
  }, [done, next, router]);

  useEffect(() => {
    if (state.status === "payment" && state.payment) {
      const f = document.createElement("form");
      f.method = "POST";
      f.action = state.payment.url;
      for (const [k, v] of Object.entries(state.payment.fields)) {
        const i = document.createElement("input");
        i.type = "hidden";
        i.name = k;
        i.value = v;
        f.appendChild(i);
      }
      document.body.appendChild(f);
      f.submit();
    }
  }, [state]);

  if (done && Step) {
    const finish = () => (next ? router.replace(next) : router.refresh());
    return (
      <SiteShell>
        <Step next={finish} skip={finish} email={email} siteName={state.siteName ?? null} />
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <div className="sx-split">
      <div className="sx-split-copy">
        <p className="sx-auth-kicker">{tx("Sign up")}</p>
        <h1 className="sx-auth-h">{tx("Your Sticks start here.")}</h1>
      </div>
      <form
        className="sx-auth-form"
        action={(fd) => {
          const { first, last } = splitName(String(fd.get("full_name") ?? ""));
          fd.delete("full_name");
          fd.set("first_name", first);
          fd.set("last_name", last);
          setEmail(String(fd.get("email") ?? ""));
          formAction(fd);
        }}
      >
        <input type="hidden" name="profile_type" value={kind} />
        <div className="sx-pill" role="radiogroup" aria-label={tx("Account type")}>
          {(["business", "life"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              className={kind === k ? "on" : undefined}
              onClick={() => setKind(k)}
            >
              {tx(k === "business" ? "Business" : "Personal")}
            </button>
          ))}
        </div>
        <div className="sx-row">
          <label className="sx-field">
            <span>{tx("Plan")}</span>
            <select name="plan" required value={plan} onChange={(e) => setPlan(e.target.value)}>
              {plans.length === 0 && <option value={plan}>{plan || tx("Loading plans…")}</option>}
              {plans.map((p) => (
                <option key={p.name} value={p.name}>
                  {planLabel(p, rates, code, kind !== "business")}
                </option>
              ))}
            </select>
          </label>
          {kind === "business" && (
            <label className="sx-field">
              <span>{tx("Company name")}</span>
              <input name="company_name" autoComplete="organization" required />
            </label>
          )}
        </div>
        <div className="sx-row">
          <label className="sx-field">
            <span>{tx("Name")}</span>
            <input name="full_name" autoComplete="name" required />
          </label>
          <label className="sx-field">
            <span>{tx("Email")}</span>
            <input name="email" type="email" autoComplete="email" required />
          </label>
        </div>
        <label className="sx-field">
          <span>{tx("Password")}</span>
          <input name="password" type="password" autoComplete="new-password" required minLength={8} />
        </label>
        {couponOpen ? (
          <label className="sx-field">
            <span>{tx("Coupon code")}</span>
            <input
              name="voucher_code"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder={tx("Your coupon")}
              value={coupon}
              onChange={(e) => setCoupon(e.target.value.toUpperCase())}
            />
          </label>
        ) : (
          <button type="button" className="sx-coupon-open" onClick={() => setCouponOpen(true)}>
            {tx("Have a coupon?")}
          </button>
        )}
        <button className="sx-submit" type="submit" disabled={pending}>
          {tx("Create account")}
        </button>
        {(state.status === "failed" || state.status === "invalid_data") && (
          <p className="sx-error" role="alert">{state.error || tx("Something went wrong.")}</p>
        )}
        {state.status === "user_exists" && <p className="sx-error" role="alert">{tx("That email already has an account.")}</p>}
        <p className="sx-auth-alt">
          {tx(copy.signInPrompt)} <a href={withReturnPath("/login", next)}>{tx(copy.signInLabel)}</a>
        </p>
      </form>
      </div>
    </SiteShell>
  );
}
