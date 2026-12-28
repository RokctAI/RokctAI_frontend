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

// Provided by agent_sdk's Next.js half (templates/app/services/public/
// opportunities.ts). The usesticks.com/funding pages and rokct.ai's landing
// search read the public RokctAI/opportunities feed (published/api/<type>.json)
// straight from GitHub (agent_sdk 1.37.1). The old backend read
// (control:get_public_opportunities) is gone: it lived only in the frozen
// Frappe module and was fed by a sync that no longer runs.
//
// tenders.json is several MB, over Next's 2 MB fetch cache, so each kind is
// kept in this server's memory for an hour instead.

export interface Opportunity {
  title: string;
  slug: string;
  institution?: string;
  organization?: string;
  closing_date?: string;
  deadline?: string;
  category?: string;
  type?: string;
  tasks?: any[];
}

function cleanTitle(title: string): string {
  return title
    .replace(/^Tender Opportunity:\s*/i, "Tender: ")
    .replace(/^Grant Opportunity:\s*/i, "Grant: ")
    .replace(/^Equity Opportunity:\s*/i, "Equity: ");
}

const PUBLISHED_API = "https://raw.githubusercontent.com/RokctAI/opportunities/main/published/api";
const KEEP_MS = 60 * 60 * 1000;
const kept = new Map<string, { at: number; rows: Record<string, any>[] }>();

function asRows(result: any): Record<string, any>[] {
  const rows = result?.data ?? result;
  return Array.isArray(rows) ? rows : [];
}

// A funder that closed keeps its card in the feed, marked INACTIVE, so that the sync doesn't add it again. Nobody can
// ask it for money, so no list, page or search here shows it (agent queue item 964).
function isGone(row: Record<string, any> | null | undefined): boolean {
  return String(row?.status ?? "").trim().toUpperCase() === "INACTIVE";
}

async function publishedRows(type: string): Promise<Record<string, any>[]> {
  const hit = kept.get(type);
  if (hit && Date.now() - hit.at < KEEP_MS) return hit.rows;
  try {
    const res = await fetch(`${PUBLISHED_API}/${type}.json`, { cache: "no-store" });
    if (!res.ok) return hit?.rows ?? [];
    const rows = asRows(await res.json()).filter((r) => !isGone(r));
    kept.set(type, { at: Date.now(), rows });
    return rows;
  } catch {
    return hit?.rows ?? [];
  }
}

export class OpportunityPublicService {
  /** Every published row of a type, without the funders that closed. */
  static async rows(type: string): Promise<Record<string, any>[]> {
    return publishedRows(type);
  }

  /** The published row for a slug, or null. */
  static async bySlug(type: string, slug: string): Promise<Record<string, any> | null> {
    return (await publishedRows(type)).find((r) => r && r.slug === slug) ?? null;
  }

  /** Rows whose title holds the query, for rokct.ai's landing search. */
  static async search(query: string) {
    const q = query.trim().toLowerCase();
    const find = async (type: string) =>
      (await publishedRows(type))
        .filter((r) => r && r.slug && String(r.title ?? "").toLowerCase().includes(q))
        .slice(0, 20)
        // Anybody may search, so the answer leaves out what holds somebody's email address (Ray 2026-12-23).
        .map(({ email, conditions, contact_person, briefing_venue, ...r }) => ({ ...r, title: cleanTitle(String(r.title ?? r.slug)) }) as Opportunity);
    const [tenders, grants, equity] = await Promise.all([find("tenders"), find("grants"), find("equity")]);
    return { tenders, grants, equity };
  }
}
