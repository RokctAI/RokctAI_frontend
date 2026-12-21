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

// The usesticks.com sign-up (queue item 54; Ray 2026-12-14, renders
// site-register-business.png and site-register-personal.png approved:
// "fine"). register/register-view.tsx (this block's) draws the page; this
// config is what auth_sdk's page and register action read:
//  - Business or Personal first, Business always selected. Business asks a
//    company name; Personal hides it and the workspace is named after the
//    person (agent-register-provision.ts names a "life" profile from the
//    first and last name, and the hub makes its address from that name).
//  - The plan as one dropdown, preselected from ?plan= (the plan button the
//    visitor tapped on the landing).
// The hub's email code step follows, as on rokct.ai.

import type { RegisterConfig, RegisterFieldOption } from "@/components/custom/auth/register-registry";
import { sticksPlanChoices } from "@/app/(auth)/sticks-register-actions";

async function planOptions(): Promise<RegisterFieldOption[]> {
  const plans = await sticksPlanChoices();
  return plans.map((p) => ({ value: p.name, label: p.name }));
}

const STICKS_REGISTER_CONFIG: RegisterConfig = {
  enabled: true,
  copy: {
    title: "Create your account",
    subtitle: "Sign up for Sticks",
    cta: "Sign up",
    signInPrompt: "Have an account?",
    signInLabel: "Sign in",
  },
  fields: [
    {
      name: "profile_type",
      label: "Account type",
      type: "cards",
      defaultValue: "business",
      required: true,
      options: [
        { value: "business", label: "Business" },
        { value: "life", label: "Personal" },
      ],
      span: 2,
    },
    {
      name: "plan",
      label: "Plan",
      type: "select",
      placeholder: "Your plan",
      fromQuery: "plan",
      required: true,
      loadOptions: planOptions,
      span: 2,
    },
    {
      name: "company_name",
      hiddenWhen: { field: "profile_type", equals: "life" },
      label: "Company name",
      type: "text",
      placeholder: "Your company",
      autoComplete: "organization",
      required: true,
      span: 2,
    },
    {
      // A coupon from the hub's super admin (Ray 2026-12-19): free access to its plans for a set time. Optional;
      // a link can carry it (usesticks.com/register?coupon=CODE), which opens the box already filled.
      name: "voucher_code",
      label: "Coupon code",
      type: "text",
      placeholder: "Your coupon",
      fromQuery: "coupon",
      span: 2,
    },
  ],
  steps: [
    {
      id: "verify_email",
      label: "Verify your email",
      skippable: false,
      load: () => import("@/components/custom/auth/agent-verify-pin-step"),
    },
  ],
};

export default STICKS_REGISTER_CONFIG;
