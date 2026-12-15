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

// usesticks.com /register (Ray 2026-12-15: the plan dropdown sat on
// "Loading"). The Sticks block's page over auth_sdk's: the same register
// config and ?plan= / ?next= handling, plus the Sticks plans with prices
// read here on the server (the hub call the landing's pricing makes,
// cached an hour) and the landing's price rates (Ray 2026-12-15: "price is
// not in the currency we see in home"), so the dropdown is filled in the first HTML and never
// waits on a browser round trip.

import { redirect } from "next/navigation";

import { TENANT_LOGIN_PATH } from "@/app/(auth)/tenant-host";
import { loadRegisterConfig, serialisableFields } from "@/components/custom/auth/register-registry";
import { sticksPlanChoices } from "@/app/(auth)/sticks-register-actions";
import { loadPriceRates, visitorCountry } from "@/components/custom/landing/sticks-sources.server";

import { RETURN_TO_PARAM, safeReturnPath } from "../return-to";

import { RegisterView } from "./register-view";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const country = await visitorCountry();
  const [config, plans, rates] = await Promise.all([
    loadRegisterConfig(),
    sticksPlanChoices().catch(() => []),
    loadPriceRates(country).catch(() => ({})),
  ]);
  if (!config.enabled) redirect(TENANT_LOGIN_PATH);

  const params = await searchParams;
  const prefilled: Record<string, string | null> = {};
  for (const field of config.fields) {
    if (!field.fromQuery) continue;
    const raw = params[field.fromQuery];
    const value = Array.isArray(raw) ? raw[0] : raw;
    prefilled[field.name] = value?.trim() || null;
  }

  return (
    <RegisterView
      copy={config.copy}
      fields={serialisableFields(config.fields)}
      hasSteps={config.steps.length > 0}
      prefilled={prefilled}
      plans={plans}
      rates={rates}
      country={country}
      next={safeReturnPath(params[RETURN_TO_PARAM])}
    />
  );
}
