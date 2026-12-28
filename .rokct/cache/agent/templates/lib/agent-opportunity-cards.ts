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


// The opportunity pages at usesticks.com/funding/<grants|tenders|equity>/<slug>
// (agent_sdk 1.37.0; they were rokct.ai/opportunities until Ray moved them on
// 2026-12-08). rokct.ai's landing search links there. Built on the server from the public RokctAI/opportunities
// repo, read from raw.githubusercontent.com with no auth and cached by Next's
// revalidate. No client call is made here.
// agent_sdk 1.21.1: the rows come from OpportunityPublicService
// (app/services/public/opportunities.ts), the same loader the landing search
// uses: GitHub's published/api/<kind>.json (agent_sdk 1.37.1). This module only turns those rows into the page's card and
// summaries; the markdown cards are never fetched or parsed. It is pure, so
// node tests it.

export type OpportunityKind = "grants" | "tenders" | "equity";
export const OPPORTUNITY_KINDS: OpportunityKind[] = ["grants", "tenders", "equity"];

export const KIND_LABEL: Record<OpportunityKind, string> = {
  grants: "Grant",
  tenders: "Tender",
  equity: "Equity",
};

export interface CardSection {
  heading: string;
  fields: { label: string; value: string }[];
  text: string[];
}

export interface OpportunityCard {
  kind: OpportunityKind;
  slug: string;
  title: string;
  sections: CardSection[];
  deadline: string | null;
  applyUrl: string | null;
  organization: string | null;
}

export interface OpportunitySummary {
  kind: OpportunityKind;
  slug: string;
  title: string;
  organization: string | null;
  deadline: string | null;
  /** What it is about, the card's headline (Ray 2026-12-08: never the tender number). */
  about: string;
  /** The small line under it: the tender number, or a funder's stage, industry and country. */
  reference: string;
}

const SLUG_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export function isOpportunityKind(value: string): value is OpportunityKind {
  return (OPPORTUNITY_KINDS as string[]).includes(value);
}

export function isValidSlug(slug: string): boolean {
  return SLUG_RE.test(slug) && !slug.includes("..");
}

// Ray 2026-12-08: the public opportunities pages live on the Sticks site at
// usesticks.com/funding (the free first layer; a Stick finds them for you on
// top). rokct.ai links there; it no longer has pages of its own.
export const FUNDING_SITE = "https://usesticks.com";

export function opportunityHref(kind: OpportunityKind, slug: string): string {
  return `/funding/${kind}/${encodeURIComponent(slug)}`;
}

/** The same page as a full address, for sites other than usesticks.com. */
export function fundingUrl(kind?: OpportunityKind, slug?: string): string {
  return kind && slug ? `${FUNDING_SITE}${opportunityHref(kind, slug)}` : `${FUNDING_SITE}/funding`;
}

export function cleanTitle(title: string): string {
  return title
    .replace(/^#\s*/, "")
    .replace(/^(Tender|Grant|Equity) Opportunity:\s*/i, "")
    .trim();
}

// A real ISO date, or null ("See Documents", "N/A", "Rolling").
export function parseDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const m = /(\d{4}-\d{2}-\d{2})/.exec(value);
  if (!m) return null;
  return Number.isNaN(Date.parse(m[1])) ? null : m[1];
}

export function isClosed(deadline: string | null, now: Date = new Date()): boolean {
  if (!deadline) return false;
  const today = now.toISOString().slice(0, 10);
  return deadline < today;
}

function cleanValue(v: string): string {
  const t = v.trim();
  return /^n\/?a$/i.test(t) ? "" : t;
}

function fieldOf(sections: CardSection[], ...labels: string[]): string | null {
  const wanted = labels.map((l) => l.toLowerCase());
  for (const s of sections) {
    for (const f of s.fields) {
      if (wanted.includes(f.label.toLowerCase()) && f.value) return f.value;
    }
  }
  return null;
}

function firstUrl(value: string | null): string | null {
  if (!value) return null;
  const m = /https?:\/\/[^\s)\]]+/.exec(value);
  return m ? m[0] : null;
}

// A published/api/<kind>.json row turned into the page's card.
export function cardFromRow(kind: OpportunityKind, row: Record<string, any>): OpportunityCard {
  const skip = new Set(["title", "slug", "category"]);
  const fields = Object.entries(row)
    .filter(([k, v]) => !skip.has(k) && typeof v === "string" && cleanValue(v))
    .map(([k, v]) => ({
      label: k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      value: cleanValue(v as string),
    }));
  const deadline = parseDate(row.deadline ?? row.closing_date);
  return {
    kind,
    slug: String(row.slug),
    title: cleanTitle(String(row.title ?? row.slug)),
    sections: [{ heading: "Quick Stats", fields, text: [] }],
    deadline,
    applyUrl: firstUrl(row.applying_link ?? row.direct_link ?? row.website ?? row.source ?? null),
    organization: cleanValue(String(row.organization ?? row.institution ?? "")) || null,
  };
}

// A title that is only a reference ("TNPA/2026/06/0004/114472/RFP",
// "E2420GXPOU Regret", "DSTI001-2026") says nothing about the work.
export function isReferenceOnly(title: string): boolean {
  const t = title.trim();
  if (!t) return true;
  if (/^[A-Z0-9/_.-]*\d[A-Z0-9/_.-]*(\s+regret)?$/i.test(t)) return true;
  return !/\s/.test(t) && /\d/.test(t);
}

function nice(v: unknown): string {
  return typeof v === "string" ? cleanValue(v) : "";
}

// The headline and the small line for a row. Tenders: the feed's `about`
// (one line from the description or the documents), else the title when it
// says something, else category and place; the tender number goes small.
// Equity: the funder's name, with stage, industry and country small.
export function aboutOf(kind: OpportunityKind, row: Record<string, any>): { about: string; reference: string } {
  const title = cleanTitle(String(row.title ?? row.slug ?? ""));
  if (kind === "equity") {
    return {
      about: title,
      reference: [row.funding_type, row.industry, row.country].map(nice).filter(Boolean).join(" · "),
    };
  }
  const number = nice(row.tender_number) && !/^ocds-/i.test(row.tender_number) ? nice(row.tender_number) : "";
  const about = nice(row.about);
  if (about) return { about, reference: isReferenceOnly(title) ? title : number || "" };
  if (!isReferenceOnly(title)) {
    const lead = /^(RFQ|RFP|RFB|BID|TENDER)[\w/-]*\s+/i.exec(title);
    const clean = title.replace(/\s*\(pdf\)$/i, "");
    return lead ? { about: clean.slice(lead[0].length), reference: lead[0].trim() } : { about: clean, reference: number };
  }
  const place = nice(row.place_required).split(" - ")[0].trim();
  const where = place ? place.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : nice(row.province);
  return { about: [nice(row.category), where].filter(Boolean).join(", ") || title, reference: title };
}

export function summaryFromRow(kind: OpportunityKind, row: Record<string, any>): OpportunitySummary {
  return {
    kind,
    slug: String(row.slug),
    title: cleanTitle(String(row.title ?? row.slug)),
    organization: cleanValue(String(row.organization ?? row.institution ?? "")) || null,
    deadline: parseDate(row.deadline ?? row.closing_date),
    ...aboutOf(kind, row),
  };
}

// The buyers' list also carries letters about a tender that is over or under way: regret letters, the names of the
// bidders, awards, cancellations, a longer validity period. Nobody can bid on those, though they have a closing date
// (Ray 2026-12-23). A new closing date, an addendum or a corrected advert stays: that tender is still open.
const NOTICE_TITLE = new RegExp(
  "regret|cancel(?:l?ed|l?ation)?\\b|validity|names of bidders|\\bnames$|bidders(?:\\s?list)?$|^publication\\b|bids received|award(?:ed)?$",
  "i",
);
const NOTICE_ABOUT = new RegExp(
  [
    "\\bregret letter",
    "^cancel",
    "[-–:(]\\s*cancel(?:l?ed|l?ation)?\\)?[.\\s]*$",
    "^publication of (?:bidders?|names|the names|awards?)\\b",
    "^bidders list",
    "^(?:tender |bid )?validity (?:period )?exten",
    "^(?:letter to extend|extension of)(?: the)?(?: tender| bid)? validity",
    "^(?:notice|notification|letter) of (?:the )?(?:intention to |intent to )?awards?\\b",
    "^award (?:letter|notice)",
    "^notice of (?:un)?successful",
    "^bids received",
    "^call for public comments?",
  ].join("|"),
  "i",
);

/** A row that tells about a tender and isn't one. */
export function isNotice(row: Pick<OpportunitySummary, "kind" | "title" | "about">): boolean {
  return row.kind === "tenders" && (NOTICE_TITLE.test(row.title.trim()) || NOTICE_ABOUT.test(row.about.trim()));
}

// Open rows, soonest deadline first. Closed rows are dropped, and so are
// undated tenders and grants (Ray 2026-12-10: only equity has no closing date).
export function openSummaries(
  rows: OpportunitySummary[],
  now: Date = new Date(),
  exclude?: string,
): OpportunitySummary[] {
  return rows
    .filter((r) => r.slug && r.slug !== exclude && !isClosed(r.deadline, now))
    .filter((r) => r.kind === "equity" || Boolean(r.deadline))
    .filter((r) => !isNotice(r))
    .sort((a, b) => {
      if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline);
      if (a.deadline) return -1;
      if (b.deadline) return 1;
      return a.title.localeCompare(b.title);
    });
}

// A published row for a slug, as the page's card; null when there is none.
export function cardForSlug(
  kind: OpportunityKind,
  slug: string,
  row: Record<string, any> | null | undefined,
): OpportunityCard | null {
  if (!isValidSlug(slug) || !row || row.slug !== slug) return null;
  return cardFromRow(kind, row);
}

export function summariesFromRows(kind: OpportunityKind, rows: Record<string, any>[]): OpportunitySummary[] {
  return rows.filter((r) => r && r.slug).map((r) => summaryFromRow(kind, r));
}
