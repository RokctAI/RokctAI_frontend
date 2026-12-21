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

// usesticks.com/card's hub calls (Ray's standing rule, 2026-12-19: fix gaps without being asked). A coupon owner who
// saved no card gets an emailed link with a token; the page asks the hub (guest cmds, by that token) what to show and,
// on the button, for PayFast's own checkout. The token is the browser's word, so the hub checks it every time.

"use server";

import { PLATFORM_GATEWAY_PATH } from "@/app/services/base/platform-gateway";

export type CardInfo =
  | {
      ok: true;
      business: string;
      plan: string;
      price: string;
      currency: string;
      cycle: string;
      free_until: string | null;
      first_charge_on: string;
      ended: boolean;
    }
  | { ok: false; reason: "unknown" | "saved" | "ended" | "service_unavailable" };

export type CardCheckout =
  | { ok: true; payment: { url: string; fields: Record<string, string> } }
  | { ok: false; reason: string };

async function hub(cmd: string, t: string): Promise<any> {
  const base = process.env.ROKCT_BASE_URL;
  if (!base || !t || t.length > 128) return { ok: false, reason: base ? "unknown" : "service_unavailable" };
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}${PLATFORM_GATEWAY_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ cmd, payload: { t } }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const body = await res.json().catch(() => null);
    const data = body && typeof body === "object" && "message" in body ? body.message : body?.data;
    if (!res.ok || !data || typeof data !== "object") return { ok: false, reason: "service_unavailable" };
    return data;
  } catch {
    return { ok: false, reason: "service_unavailable" };
  }
}

export async function cardInfo(t: string): Promise<CardInfo> {
  return (await hub("control:coupon_card_page", t)) as CardInfo;
}

export async function cardCheckout(t: string): Promise<CardCheckout> {
  const out = await hub("control:coupon_card_checkout", t);
  if (out?.ok && out.payment && typeof out.payment.url === "string" && out.payment.url.startsWith("https://")) return out as CardCheckout;
  return { ok: false, reason: String(out?.reason ?? "service_unavailable") };
}
