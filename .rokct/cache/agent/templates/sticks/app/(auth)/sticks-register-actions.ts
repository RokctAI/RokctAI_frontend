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

// The Sticks sign-up's plan dropdown (Ray 2026-12-14: "should be like
// dropdown", "plan had price in dropdown"). The same Sticks plans the
// landing's pricing lists, read on the server from the hub (cached there
// for an hour), each labelled with its price: "Pro · $20 a month".

"use server";

import { loadSticksPlans } from "@/components/custom/landing/sticks-sources.server";

export interface SticksPlanChoice {
  name: string;
  /** The hub's monthly cost, in `currency`; 0 for a free plan. */
  cost: number;
  currency: string;
}

/** The Sticks plans as the landing's pricing lists them (register/register-view.tsx prices them). */
export async function sticksPlanChoices(): Promise<SticksPlanChoice[]> {
  const plans = await loadSticksPlans();
  return plans.filter((p) => p.name).map((p) => ({ name: p.name, cost: p.free ? 0 : p.cost, currency: p.currency }));
}
