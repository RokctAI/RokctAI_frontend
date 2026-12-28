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
// Why a sign-up did not go through, and what the person can do about it
// (queue item 396). The hub refuses in English sentences (control
// fleet/pulsar/lib: provision_tenant.py, coupons.py, payfast_billing.py;
// their test test_the_hubs_words_the_website_knows pins the ones read here).
// Each known one becomes a heading, a reason and a next step from the phrase
// books, so it reads in the visitor's language. A sentence that is not known
// is shown as the hub said it, never hidden. Client-safe, no imports.

/** The site's own failures, as app/(auth)/agent-register-provision.ts hands them on. */
export const NO_ANSWER = "We couldn't get an answer from our server.";
export const OUR_FAULT = "Something went wrong on our side.";
export const NOT_OPEN = "Sign-up isn't working right now.";
export const NO_PAYMENT_PAGE = "We couldn't open the payment page.";
export const NO_NAME = "Please type your company name.";
export const HAS_ACCOUNT = "A user with this email address already exists.";
export const NO_PLANS = "We couldn't load the plans.";

export interface SignUpRefusal {
  head: string;
  /** May hold {name} or {plans}: see `fillIn`. */
  why: string;
  next: string;
  values: Record<string, string>;
  /** Not a refusal but a question: the word sent back in `agreed`, and the button that says yes to it. */
  agree?: string;
  go?: string;
}

export const REFUSED = "Your sign-up didn't go through";
const UNSURE = "We can't tell if your sign-up went through";

const NO_COUPON = "Use another coupon, or clear the box to sign up without one.";
export const NOT_SET_UP = "We couldn't set up your account just now.";
const LATER = "Please try again in a few minutes.";

type Rule = [RegExp, string, string, string?];

/** What the hub or the site says; the reason; the next step; the heading when it isn't REFUSED. */
const RULES: Rule[] = [
  [/(user|customer account) with this email address already exists|email works at Sticks Platforms/i,
    "That email already has an account.", "Sign in with it, or use another email address."],
  [/^That coupon code is not valid/, "We don't know that coupon code.", "Check it for a typing mistake, or clear the box to sign up without one."],
  [/^That coupon is no longer active/, "That coupon no longer works.", NO_COUPON],
  [/^That coupon has expired/, "That coupon has expired.", NO_COUPON],
  [/^That coupon has been used up/, "That coupon has been used up.", NO_COUPON],
  [/^This business has already used that coupon/, "You have already used that coupon.", NO_COUPON],
  [/^That coupon does not work for this plan\. It works for: (?<plans>.*)\.$/s,
    "That coupon doesn't work on the plan you picked. It works on {plans}.", "Pick a plan it works on, or clear the coupon."],
  [/^This plan is by invitation only/, "That plan is by invitation only.", "Pick another plan, or add the coupon you were given."],
  [/^Subscription Plan '.*' not found|^Please choose a Sticks plan/s, "That plan isn't available.", "Refresh the page and pick another plan."],
  [/^Password must be at least/, "Your password is too short.", "Use 8 characters or more."],
  [/valid email address/, "That email address doesn't look right.", "Check it for a typing mistake."],
  [/^Required fields are missing|must be non-empty|^Every account field is required|^Please type your company name/,
    "Something is still empty.", "Fill in every box, then press Create account again."],
  [/^We can't take payments right now|^We couldn't open the payment page/,
    "We can't take payments right now, so nothing was charged.", LATER],
  [/^We could not (find room for|set up|start setting up) '/, NOT_SET_UP, LATER],
  [/^We couldn't load the plans/, "We couldn't load the plans.", "Refresh the page in a few minutes."],
  [/^Sign-up isn't working right now/, "Sign-up isn't working right now. The fault is on our side.", "Please try again later."],
  // The work may have been done although no answer came.
  [/^We couldn't get an answer|^Something went wrong on our side|^Could not create user/,
    "We didn't get a clear answer from our server.",
    "Try again in a minute. If it then says that your email has an account, sign in: the first try worked.", UNSURE],
];

/** What the hub asks before it goes on (queue item 665): nothing was made or charged yet. */
const ASKS: [RegExp, Omit<SignUpRefusal, "values">][] = [
  [/^A business called '(?<name>.*)' is already here/s, {
    head: "There's already a business called {name}",
    why: "If it's yours, sign in.",
    next: "If it's another business, go on. Two businesses can have the same name, and each sees only its own work.",
    agree: "same_name", go: "Go on with this name" }],
  [/^You have had your free days\. You pay (?<today>.+) today, then (?<each>.+) a (?<period>month|year)\.$/, {
    head: "Welcome back",
    why: "You had your free days last time, so your plan starts today. You pay {today} now, then {each} a {period}.",
    next: "Your new business starts empty.",
    agree: "pay_today", go: "Go to payment" }],
];

export function signUpRefusal(said: string | null | undefined): SignUpRefusal {
  const text = (said ?? "").trim() || OUR_FAULT;
  for (const [pattern, ask] of ASKS) {
    const hit = pattern.exec(text);
    if (hit) return { ...ask, values: { ...hit.groups } };
  }
  for (const [pattern, why, next, head = REFUSED] of RULES) {
    const hit = pattern.exec(text);
    if (!hit) continue;
    return { head, why, next, values: { ...hit.groups } };
  }
  return { head: REFUSED, why: text, next: "Check what you typed, then try again.", values: {} };
}

/** They left PayFast's page without paying: nothing is made until they do. */
export const STOPPED: SignUpRefusal = {
  head: "Your sign-up isn't finished",
  why: "No payment reached us from PayFast, so no account was made yet.",
  next: "What you typed is still here. Fill in your password if it's empty, then press Create account.",
  values: {},
};

/** Every phrase this file can show, for the test that each has its Afrikaans. */
export const REFUSAL_PHRASES: string[] = [
  ...new Set([REFUSED, UNSURE, STOPPED.head, STOPPED.why, STOPPED.next, signUpRefusal("?").next, ...RULES.flatMap(([, why, next]) => [why, next]), ...ASKS.flatMap(([, ask]) => [ask.head, ask.why, ask.next, ask.go ?? ""])]),
];

/** Put the values into a translated reason. "month" and "year" are words themselves, so translate them first. */
export function fillIn(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);
}
