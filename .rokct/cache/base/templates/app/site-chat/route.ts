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

// The way from this site's chat to the server (base_sdk 1.89.0). The page asks here, and this asks the platform as the
// site, signed out: pulsar's api.website_chat.opened, .ask and .person. The visitor's address goes along on the inside way
// (visitor-call.ts), so the server counts a visitor's questions and not this website's.
//
//   GET                                      -> { on, name, head, privacy }: writes nothing and asks no model
//   POST { do: "ask", text, chat?, who? }    -> { chat, answer, person, closed?, sent? }
//   POST { do: "person", text?, chat?, who? } -> { chat, sent, by }
//
// What went wrong comes back as { error } in words the visitor may read.

import { listPublicTerms } from "@/app/actions/base/legal";
import { PLATFORM_GATEWAY_PATH } from "@/app/services/base/gateway-constants";
import { envBaseUrl, normalizeSiteUrl } from "@/app/services/base/tenant-hosts";
import { fetchForVisitor, visitorAddress } from "@/app/services/base/visitor-call";
import { loadSiteChat, privacyLink } from "@/components/custom/landing/site-chat";

const AWAY = "We can't answer right now. Please try again a little later.";
const FOR = 60_000; // how long this site goes by what the server said of the switch
const MOST = 4_000; // bytes of a body

type Opened = { on: boolean; name?: string; head?: string; privacy?: string };
let kept: { at: number; opened: Opened } | undefined;

/** The platform that keeps the chats; its own setting for a site whose other calls go elsewhere. */
function server(): string | undefined {
  return normalizeSiteUrl(process.env.SITE_CHAT_URL) ?? envBaseUrl();
}

async function call(cmd: string, payload: Record<string, unknown>, address?: string): Promise<{ status: number; said: unknown }> {
  const base = server();
  if (!base) return { status: 503, said: null };
  const r = await fetchForVisitor(
    `${base}${PLATFORM_GATEWAY_PATH}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cmd: `api.website_chat.${cmd}`, payload }),
      cache: "no-store",
      signal: AbortSignal.timeout(25_000),
    },
    address,
  );
  const said = (await r.json().catch(() => null)) as { message?: unknown; error?: unknown } | null;
  return { status: r.status, said: r.ok ? (said?.message ?? said) : said?.error };
}

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

export async function GET(): Promise<Response> {
  const config = await loadSiteChat();
  if (!config || !server()) return json({ on: false });
  if (!kept || Date.now() - kept.at > FOR) {
    let opened: Opened = { on: false };
    try {
      const { status, said } = await call("opened", { site: config.site });
      const s = (said ?? {}) as Opened;
      if (status === 200 && s.on === true && s.name) {
        opened = { on: true, name: String(s.name), head: String(s.head ?? ""), privacy: privacyLink(await listPublicTerms().catch(() => [])) };
      }
    } catch (error) {
      console.error("[site-chat] the server did not answer:", error);
    }
    kept = { at: Date.now(), opened };
  }
  return json(kept.opened);
}

/** Only this site's own pages may ask: another site's page can't use a visitor's browser to do it. */
function fromHere(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = request.headers.get("origin");
  return !origin || origin.replace(/^https?:\/\//, "") === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
}

export async function POST(request: Request): Promise<Response> {
  const config = await loadSiteChat();
  if (!config) return json({ error: "There is no chat here." }, 404);
  if (!fromHere(request) || !(request.headers.get("content-type") ?? "").includes("application/json")) return json({ error: AWAY }, 403);
  const raw = await request.text();
  if (raw.length > MOST) return json({ error: "That is too long." }, 413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return json({ error: AWAY }, 400);
  }
  const act = body?.do;
  if (act !== "ask" && act !== "person") return json({ error: AWAY }, 400);
  const words = (v: unknown, most: number) => (typeof v === "string" ? v.slice(0, most) : undefined);
  const w = body.who as Record<string, unknown> | undefined;
  const text = words(body.text, 2000);
  // An empty message goes no further than this.
  if (act === "ask" && !text?.trim()) return json({ error: "Type a question first." }, 417);
  try {
    const { status, said } = await call(
      act,
      {
        site: config.site,
        text,
        chat: words(body.chat, 64),
        ...(w && typeof w === "object" ? { who: { name: words(w.name, 200), contact: words(w.contact, 200), guardian: w.guardian === true } } : {}),
      },
      visitorAddress(request.headers),
    );
    if (status === 200 && said && typeof said === "object") return json(said);
    // 417 and 429 are the server's own words for a visitor; anything else is no news for them.
    return json({ error: (status === 417 || status === 429) && typeof said === "string" ? said : AWAY }, status === 200 ? 502 : status >= 400 ? status : 502);
  } catch (error) {
    console.error("[site-chat] a visitor's message got no answer:", error);
    return json({ error: AWAY }, 502);
  }
}
