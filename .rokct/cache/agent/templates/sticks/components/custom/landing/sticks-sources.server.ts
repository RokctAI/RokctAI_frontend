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

// The two GitHub reads behind the Sticks landing (agent_sdk 1.24.0): the
// newest RokctAI/sticks release and the app's tour screenshot listing.
// Server only. Both are public, unauthenticated reads cached for an hour
// (Next's fetch cache, `revalidate: 3600`), so the page follows a new
// release or a new tour capture within the hour without a redeploy, and a
// visitor's browser never calls GitHub's API. Neither ever throws: a
// failed read answers `undefined` and sticks-sources.ts turns that into
// the releases-page fallback (downloads) or the last known file names
// (screens).

import "server-only";

import {
  STICKS_LATEST_RELEASE_API,
  STICKS_TOUR_DARK_LISTING_API,
  STICKS_TOUR_LISTING_API,
  pickDownloads,
  tourScreenFiles,
  type Downloads,
  type ReleasePayload,
  type TourFiles,
  STICKS_PLAN_CATEGORY,
} from "./sticks-sources";

import { headers } from "next/headers";
import { platformCall } from "@/app/services/base/platform-gateway";

const HOUR = 3600;
const HEADERS = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };

async function readJson(url: string): Promise<{ status: number; body: unknown } | undefined> {
  try {
    const response = await fetch(url, {
      headers: HEADERS,
      next: { revalidate: HOUR },
      signal: AbortSignal.timeout(6000),
    });
    if (response.status === 404) return { status: 404, body: null };
    if (!response.ok) return undefined;
    return { status: response.status, body: await response.json() };
  } catch {
    return undefined;
  }
}

/** The download buttons' facts. */
export async function loadDownloads(): Promise<Downloads> {
  const answer = await readJson(STICKS_LATEST_RELEASE_API);
  if (!answer) return pickDownloads(undefined);
  if (answer.status === 404) return pickDownloads(null);
  return pickDownloads(answer.body as ReleasePayload);
}

/** Step id -> today's screenshot file name, light and dark (empty when a listing could not be read or does not exist yet). */
export async function loadTourScreens(): Promise<TourFiles> {
  const [light, dark] = await Promise.all([readJson(STICKS_TOUR_LISTING_API), readJson(STICKS_TOUR_DARK_LISTING_API)]);
  return {
    light: light && light.status !== 404 ? tourScreenFiles(light.body) : {},
    dark: dark && dark.status !== 404 ? tourScreenFiles(dark.body) : {},
  };
}

/** One Sticks plan from the hub's Subscription Plan catalogue, priced for the visitor. */
export interface SticksPlan {
  name: string;
  /** The hub's own amount, times the hub's exchange rate for the visitor's country. */
  cost: number;
  currency: string;
  interval: string;
  trialDays: number;
  storageGb: number | null;
  tenders: boolean;
  seats: number | null;
  free: boolean;
}

/** The visitor's country code (ISO 2), from the edge headers rokct.ai reads; "" when unknown. */
export async function visitorCountry(): Promise<string> {
  try {
    const h = await headers();
    const code = h.get("cf-ipcountry") || h.get("x-vercel-ip-country") || h.get("x-country-code") || "";
    return /^[A-Za-z]{2}$/.test(code) && code.toUpperCase() !== "XX" ? code.toUpperCase() : "";
  } catch {
    return "";
  }
}

/**
 * The hub's currency and exchange rate for a country, the way rokct.ai's
 * pricing asks (control:get_pricing_metadata). USD at 1.0 when the hub
 * does not answer: the plans' own amounts, never a guessed rate.
 */
async function priceLocale(country: string): Promise<{ currency: string; rate: number }> {
  if (!country) return { currency: "USD", rate: 1 };
  try {
    const answer = await platformCall<unknown>("control:get_pricing_metadata", { country_code: country }, { requireAuth: false });
    const m = (Array.isArray(answer) ? null : ((answer as { message?: unknown } | null)?.message ?? answer)) as
      | { currency?: unknown; exchange_rate?: unknown }
      | null;
    const currency = typeof m?.currency === "string" && m.currency ? m.currency : "USD";
    const rate = Number(m?.exchange_rate);
    return Number.isFinite(rate) && rate > 0 ? { currency, rate } : { currency: "USD", rate: 1 };
  } catch {
    return { currency: "USD", rate: 1 };
  }
}

/**
 * The Sticks plans: the hub's own plans and amounts (Ray, 2026-12-08:
 * "same amounts from hub, converted to rand if you in south africa"),
 * monthly rows only, converted with the hub's rate for the visitor's
 * country. No price is written in this repo. Empty on any failure: the
 * pricing section then hides itself.
 */
export async function loadSticksPlans(country: string): Promise<SticksPlan[]> {
  try {
    const [response, locale] = await Promise.all([
      // The hub's guest plans command (control:get_subscription_plans), as
      // rokct.ai reads them; the hub refuses a guest frappe.client.get_list.
      platformCall<unknown>("control:get_subscription_plans", { category: STICKS_PLAN_CATEGORY }, { requireAuth: false }),
      priceLocale(country),
    ]);
    const rows = Array.isArray(response) ? response : (response as { message?: unknown } | null)?.message;
    if (!Array.isArray(rows)) return [];
    return rows
      .filter((r: Record<string, unknown>) => String(r.billing_cycle ?? "Monthly") === "Monthly" && Number(r.allow_self_subscription ?? 1) === 1)
      .map((r: Record<string, unknown>) => {
        const usd = String(r.currency ?? "USD") === "USD";
        const cost = Number(r.cost);
        return {
          name: String(r.plan_name ?? r.item ?? "").replace(/\s*\((Monthly|Yearly)\)\s*$/, ""),
          cost: usd ? Math.round(cost * locale.rate) : cost,
          currency: usd ? locale.currency : String(r.currency),
          interval: "Month",
          trialDays: Number(r.trial_period_days ?? 0) || 0,
          storageGb: Number(r.storage_quota_gb) > 0 ? Number(r.storage_quota_gb) : null,
          tenders: Number(r.enable_tenders) === 1,
          seats: Number(r.base_user_count) > 0 ? Number(r.base_user_count) : null,
          free: Number(r.is_free_plan) === 1 || cost === 0,
        };
      })
      .filter((p) => p.name && Number.isFinite(p.cost));
  } catch {
    return [];
  }
}
