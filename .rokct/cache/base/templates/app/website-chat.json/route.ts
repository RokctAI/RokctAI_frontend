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

// What this site says in public, for the Stick that answers its visitors (base_sdk 1.89.0). The server reads it here
// (pulsar.website_chat), so the Stick knows exactly what the site says today and nothing else. It is public, as every word
// in it stands on the site already. `privacy` is the page on people's details: the chat goes on only when that page speaks of
// it, and the server reads it there itself. No chat registered: there is no such file.

import { listPublicTerms } from "@/app/actions/base/legal";
import { loadSiteChat, privacyLink } from "@/components/custom/landing/site-chat";

export const dynamic = "force-dynamic"; // prices are read when it is asked for

export async function GET(): Promise<Response> {
  const config = await loadSiteChat();
  if (!config) return new Response("Not found", { status: 404 });
  const { facts, rules, locked } = await config.facts();
  const privacy = privacyLink(await listPublicTerms().catch(() => []));
  return Response.json(
    { business: config.business, facts, rules, locked, pupils: config.pupils === true, privacy },
    { headers: { "cache-control": "public, max-age=300", "x-robots-tag": "noindex" } },
  );
}
