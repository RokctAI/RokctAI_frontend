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

// usesticks.com/funding's lists (agent_sdk 1.37.0, split out of the page in
// 1.46.0): every open tender, grant and equity funder. Each list shows 6
// cards, and "Show more" adds 12 at a time through the address
// (?tenders=18), so the page stays short and works with no script. Rows come
// from OpportunityPublicService (the public feed on GitHub).
//
// Two routes draw it (queue: "/funding split"). app/funding/page.tsx is the
// default view with no params: it reads no address, cookie or header, so
// Next builds it once and serves it from cache (an hour, like the feed).
// app/funding/filtered/page.tsx reads the params and renders on each hit;
// the host's next.config.mjs sends /funding there whenever the address
// carries a list param or the visitor reads another language, so the
// address in the browser stays /funding?... and every link below is
// unchanged.

import Link from "next/link";

import { FundingCard, FundingFrame, FundingPitch, FUNDING_WORDS } from "@/components/custom/landing/funding";
import { FundingFilterForm } from "@/components/custom/landing/funding-filter.client";
import { FundingShare } from "@/components/custom/landing/funding-share.client";
import { tx } from "@/app/lib/i18n/phrases";
import { OpportunityPublicService } from "@/app/services/public/opportunities";
import { OPPORTUNITY_KINDS, openSummaries, summariesFromRows, type OpportunityKind } from "@/lib/agent-opportunity-cards";

const FIRST = 6;
const STEP = 12;
const ORDER: OpportunityKind[] = ["tenders", "grants", "equity"];

/* Filters (Ray 2026-12-08: "we need filters on these opportunities").
 * Plain GET params per list, so they work without JavaScript:
 * <kind>_q (words), <kind>_place, <kind>_type. */
type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function placeOf(kind: OpportunityKind, row: Row): string {
  if (kind === "tenders") return str(row.province);
  if (kind === "equity") return str(row.country);
  const m = str(row.title).match(/\(([^()]+)\)\s*$/);
  return m ? m[1].trim() : "";
}
const STAGES = ["Pre-Seed", "Seed", "Series A", "Series B", "Growth"];
function typesOf(kind: OpportunityKind, row: Row): string[] {
  if (kind === "tenders") return [str(row.category)].filter(Boolean);
  if (kind === "equity") {
    const t = str(row.funding_type).toLowerCase();
    return STAGES.filter((s) => t.includes(s.toLowerCase()));
  }
  return [];
}
function top(values: string[], n: number): string[] {
  const c = new Map<string, number>();
  for (const v of values) if (v) c.set(v, (c.get(v) ?? 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([v]) => v).sort();
}

function filtered(kind: OpportunityKind, rows: Row[], params: FundingParams) {
  const all = openSummaries(summariesFromRows(kind, rows));
  const open = new Set(all.map((s) => s.slug));
  const openRows = rows.filter((r) => open.has(str(r.slug)));
  const q = one(params[`${kind}_q`]).toLowerCase();
  const place = one(params[`${kind}_place`]);
  const type = one(params[`${kind}_type`]);
  const keep = new Set(
    openRows
      .filter((r) => !place || placeOf(kind, r) === place)
      .filter((r) => !type || typesOf(kind, r).includes(type))
      .filter((r) => !q || JSON.stringify([r.title, r.about, r.description, r.institution, r.organization, r.industry]).toLowerCase().includes(q))
      .map((r) => str(r.slug)),
  );
  return {
    items: all.filter((s) => keep.has(s.slug)),
    openCount: all.length,
    filters: {
      q,
      place,
      type,
      places: top(openRows.map((r) => placeOf(kind, r)), kind === "tenders" ? 12 : 20),
      types: kind === "grants" ? [] : kind === "equity" ? STAGES : top(openRows.flatMap((r) => typesOf(kind, r)), 15),
      on: Boolean(q || place || type),
    },
  };
}

function shown(value: string | string[] | undefined): number {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isFinite(n) && n > FIRST ? Math.floor(n) : FIRST;
}

export type FundingParams = Record<string, string | string[] | undefined>;

/** Both /funding views: the page reads no address, the filtered view passes its params. */
export async function FundingList({ params }: { params: FundingParams }) {
  const lists = await Promise.all(
    ORDER.filter((k) => OPPORTUNITY_KINDS.includes(k)).map(async (kind) => ({
      kind,
      ...filtered(kind, await OpportunityPublicService.rows(kind), params),
    })),
  );
  const total = lists.reduce((n, l) => n + l.openCount, 0);
  const counts = Object.fromEntries(lists.map((l) => [l.kind, shown(params[l.kind])]));
  const keepFilters = () => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (/_(q|place|type)$/.test(k) && one(v)) q.set(k, one(v));
    return q;
  };
  const moreHref = (kind: OpportunityKind) => {
    const q = keepFilters();
    for (const l of lists) if (counts[l.kind] > FIRST || l.kind === kind) q.set(l.kind, String(l.kind === kind ? counts[l.kind] + STEP : counts[l.kind]));
    return `/funding?${q.toString()}#${kind}`;
  };
  // Back to the first six of this list (Ray 2026-12-08: "more but not less").
  const lessHref = (kind: OpportunityKind) => {
    const q = keepFilters();
    for (const l of lists) if (l.kind !== kind && counts[l.kind] > FIRST) q.set(l.kind, String(counts[l.kind]));
    const qs = q.toString();
    return `/funding${qs ? `?${qs}` : ""}#${kind}`;
  };
  // Ray 2026-12-08: what was picked shows beside Filter as small chips, each with × to drop it.
  const clearHref = (kind: OpportunityKind) => {
    const q = keepFilters();
    for (const key of ["q", "place", "type"]) q.delete(`${kind}_${key}`);
    const qs = q.toString();
    return `/funding${qs ? `?${qs}` : ""}#${kind}`;
  };
  const dropHref = (kind: OpportunityKind, key: string) => {
    const q = keepFilters();
    q.delete(`${kind}_${key}`);
    const qs = q.toString();
    return `/funding${qs ? `?${qs}` : ""}#${kind}`;
  };

  return (
    <FundingFrame>
      <section className="frame t-paper hero" aria-labelledby="fund-h">
        <div className="wrap">
          <h1 id="fund-h">{tx("Every open tender, grant and funder.")}</h1>
          <p className="lede">
            {total} {tx("open right now. Free to browse. Check back every day, or")}{" "}
            <span className="pen">{tx("don't.")}</span>
          </p>
          <div className="chips">
            {lists.map(({ kind, openCount }) => (
              <a key={kind} className="chip" href={`#${kind}`}>
                {tx(FUNDING_WORDS[kind].many)} · {openCount}
              </a>
            ))}
          </div>
          <div className="fund-hero-share">
            <FundingShare card="/funding/card" page="/funding" title={`${total} open right now. Free to browse. Check back every day, or don't.`} compact />
          </div>
        </div>
      </section>

      <FundingPitch />

      {lists.map(({ kind, items, filters }) => {
        const n = counts[kind];
        const left = items.length - n;
        return (
          <section key={kind} id={kind} className="frame t-paper" aria-labelledby={`fund-${kind}`}>
            <div className="wrap">
              {/* Ray 2026-12-08: Filter sits right of the heading; picks show as small chips with ×; the bar opens on tap. */}
              <input type="checkbox" id={`fund-f-${kind}`} className="fund-filter-toggle" hidden />
              <div className="fund-head">
                <h2 id={`fund-${kind}`}>{tx(FUNDING_WORDS[kind].many)}</h2>
                <div className="fund-filter-row">
                  {([["q", filters.q], ["place", filters.place], ["type", filters.type]] as const)
                    .filter(([, v]) => v)
                    .map(([key, v]) => (
                      <Link key={key} className="fund-pick" href={dropHref(kind, key)} scroll={false} aria-label={`${tx("Remove")} ${v}`}>
                        <b>{key === "q" ? `“${v}”` : v}</b> <span aria-hidden="true">×</span>
                      </Link>
                    ))}
                  <label htmlFor={`fund-f-${kind}`} className="btn btn-line btn-sm" role="button">{tx("Filter")}</label>
                </div>
              </div>
              <FundingFilterForm key={`${filters.q}|${filters.place}|${filters.type}`} kind={kind}>
                <input type="search" name={`${kind}_q`} defaultValue={filters.q} placeholder={tx("Search")} aria-label={tx("Search")} />
                <select name={`${kind}_place`} defaultValue={filters.place} aria-label={tx(kind === "tenders" ? "Province" : "Country")}>
                  <option value="">{tx(kind === "tenders" ? "All provinces" : "All countries")}</option>
                  {filters.places.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
                {filters.types.length > 0 ? (
                  <select name={`${kind}_type`} defaultValue={filters.type} aria-label={tx(kind === "equity" ? "Stage" : "Category")}>
                    <option value="">{tx(kind === "equity" ? "All stages" : "All categories")}</option>
                    {filters.types.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                ) : null}
                <button className="btn btn-ink btn-sm" type="submit">{tx("Apply")}</button>
                {filters.on ? <Link className="fund-clear" href={clearHref(kind)} scroll={false}>{tx("Clear")}</Link> : null}
              </FundingFilterForm>
              {items.length === 0 ? (
                <p className="fund-empty">{tx("Nothing open right now. A Stick would tell you the day one opens.")}</p>
              ) : (
                <div className="fund-grid">
                  {items.slice(0, n).map((item) => (
                    <FundingCard key={item.slug} item={item} />
                  ))}
                </div>
              )}
              {left > 0 || n > FIRST ? (
                <div className="fund-more">
                  {left > 0 ? (
                    <Link className="btn btn-line btn-sm" href={moreHref(kind)} scroll={false}>
                      {tx("Show")} {Math.min(STEP, left)} {tx("more")} · {left} {tx("left")}
                    </Link>
                  ) : null}
                  {n > FIRST ? (
                    <Link className="btn btn-line btn-sm" href={lessHref(kind)} scroll={false}>
                      {tx("Show less")}
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        );
      })}
    </FundingFrame>
  );
}
