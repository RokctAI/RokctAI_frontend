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
// What someone typed on the sign-up form, kept while they are on PayFast's
// page (queue item 396): if they come back without paying, the form still has
// it. Only in this browser tab (sessionStorage), and never the password.
// Written and read by the register view, dropped once the account is made
// (register view, agent-paid-signup.tsx).

const KEY = "sticks_held_sign_up";

export interface HeldForm {
  kind: "business" | "life";
  plan: string;
  company: string;
  /** The country picked, as two letters. */
  country: string;
  name: string;
  email: string;
  coupon: string;
}

export function holdForm(form: HeldForm): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(form));
  } catch {
    // Private windows may refuse: then the form is simply empty on the way back.
  }
}

export function readHeldForm(): HeldForm | null {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    if (!kept || typeof kept !== "object") return null;
    const text = (v: unknown) => (typeof v === "string" ? v : "");
    return {
      kind: kept.kind === "life" ? "life" : "business",
      plan: text(kept.plan),
      company: text(kept.company),
      country: text(kept.country),
      name: text(kept.name),
      email: text(kept.email),
      coupon: text(kept.coupon),
    };
  } catch {
    return null;
  }
}

export function forgetHeldForm(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing was kept.
  }
}
