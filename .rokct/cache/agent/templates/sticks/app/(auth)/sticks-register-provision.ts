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

// The usesticks.com sign-up's provisioner: rokct.ai's
// (agent-register-provision.ts, the hub's provision_new_tenant under the
// deployment's administrator keys) with the Sticks plan name turned back
// into the hub's catalogue name. The landing and the dropdown show plans
// as the hub lists them minus the " (Monthly)" suffix; the provisioner
// looks plans up by their full plan_name.

import agentRegisterProvisioner from "@/app/(auth)/agent-register-provision";
import type { RegisterOutcome, RegisterProvisioner, RegisterSubmission } from "@/app/(auth)/register-provision";
import { getSubscriptionPlans } from "@/lib/actions/getSubscriptionPlans";
import { loadSticksPlans } from "@/components/custom/landing/sticks-sources.server";

const SUFFIX = /\s*\((Monthly|Yearly)\)\s*$/;

/** The hub's plan_name for a Sticks plan as the site shows it; unchanged when none matches. */
export async function hubPlanName(shown: string): Promise<string> {
  if (!shown) return shown;
  const res = await getSubscriptionPlans();
  if (!res.success || !Array.isArray(res.data)) return shown;
  const names = res.data.map((p: { plan_name?: string }) => String(p.plan_name ?? ""));
  return names.find((n) => n === shown) ?? names.find((n) => n.replace(SUFFIX, "") === shown && /Monthly/.test(n)) ?? shown;
}

const sticksRegisterProvisioner: RegisterProvisioner = {
  async provision(submission: RegisterSubmission): Promise<RegisterOutcome> {
    // Only a Sticks plan makes a tenant here (Ray 2026-12-15: a usesticks.com sign-up must never make a
    // Supacharge or other product's tenant). The form's plan is the browser's word, so it is checked on the
    // server against the Sticks plans the dropdown lists (the hub's Sticks category) before the hub is called.
    const shown = (submission.values.plan ?? "").trim();
    const sticksPlans = (await loadSticksPlans()).map((p) => p.name);
    if (!shown || !sticksPlans.includes(shown.replace(SUFFIX, ""))) {
      return { status: "invalid_data", error: "Please choose a Sticks plan." };
    }
    const plan = await hubPlanName(shown);
    return agentRegisterProvisioner.provision({ ...submission, values: { ...submission.values, plan } });
  },
};

export default sticksRegisterProvisioner;
