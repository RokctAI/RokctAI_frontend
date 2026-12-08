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
// auth_sdk 1.15.0: where a visitor came from (Ray, 2026-12-07: clients arrive
// from different front doors, such as juvoplatforms or usesticks.com). On the
// first request with no cookie, middleware.ts saves the address they landed on,
// the page that sent them and any utm tags in one first-party cookie; register()
// reads it back and hands it to the provisioner as `source`, and the default
// provisioner sends it to the site as `signup_source`. Pure: no Next.js import,
// so the node suite runs it as is.

export const SIGNUP_SOURCE_COOKIE = "rokct_signup_source";
/** 90 days, in seconds. */
export const SIGNUP_SOURCE_MAX_AGE = 90 * 24 * 60 * 60;
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const MAX_FIELD = 300;

export interface SignupSource {
  /** host + path of the first page seen, e.g. juvoplatforms.com/pricing (no query). */
  landing: string;
  /** The page that sent the visitor (Referer), when another site did. */
  referrer?: string;
  utm?: Partial<Record<(typeof UTM_KEYS)[number], string>>;
  /** ISO time of the first visit. */
  at: string;
}

const clip = (s: string) => s.slice(0, MAX_FIELD);

/** The source of a first request, from its URL and Referer header. */
export function sourceFromRequest(url: URL, referer: string | null, now: Date = new Date()): SignupSource {
  const src: SignupSource = { landing: clip(url.host + url.pathname), at: now.toISOString() };
  if (referer) {
    try {
      const r = new URL(referer);
      if (r.host !== url.host) src.referrer = clip(r.host + r.pathname);
    } catch {
      // not a URL: dropped
    }
  }
  const utm: SignupSource["utm"] = {};
  for (const k of UTM_KEYS) {
    const v = url.searchParams.get(k)?.trim();
    if (v) utm[k] = clip(v);
  }
  if (Object.keys(utm).length) src.utm = utm;
  return src;
}

export function encodeSource(src: SignupSource): string {
  return encodeURIComponent(JSON.stringify(src));
}

/** The cookie's source, or null when it is missing or not ours. */
export function decodeSource(value: string | undefined | null): SignupSource | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(value)) as Record<string, unknown>;
    if (typeof parsed.landing !== "string" || typeof parsed.at !== "string") return null;
    const out: SignupSource = { landing: clip(parsed.landing), at: clip(parsed.at) };
    if (typeof parsed.referrer === "string") out.referrer = clip(parsed.referrer);
    if (parsed.utm && typeof parsed.utm === "object") {
      const utm: SignupSource["utm"] = {};
      for (const k of UTM_KEYS) {
        const v = (parsed.utm as Record<string, unknown>)[k];
        if (typeof v === "string" && v) utm[k] = clip(v);
      }
      if (Object.keys(utm).length) out.utm = utm;
    }
    return out;
  } catch {
    return null;
  }
}

/**
 * The cookie the browser writes on a first visit (session-provider.tsx, 1.17.0).
 * Written client-side, not by middleware, so signed-out pages carry no
 * Set-Cookie and the ingress can cache them. Not HttpOnly for that reason; it
 * holds only where the visitor came from.
 */
export function sourceCookie(src: SignupSource, secure: boolean): string {
  return `${SIGNUP_SOURCE_COOKIE}=${encodeSource(src)}; Path=/; Max-Age=${SIGNUP_SOURCE_MAX_AGE}; SameSite=Lax${secure ? "; Secure" : ""}`;
}
