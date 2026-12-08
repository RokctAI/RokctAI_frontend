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

// usesticks.com/funding (agent_sdk 1.37.0): every open tender, grant and
// equity funder. Each list shows 6 cards, and "Show more" adds 12 at a time
// through the address (?tenders=18), so the page stays short and works with
// no script. Rows come from OpportunityPublicService (the public feed on
// GitHub).

import type { Metadata } from "next";
import Link from "next/link";

import { FundingCard, FundingFrame, FundingPitch, FUNDING_WORDS } from "@/components/custom/landing/funding";
import { tx } from "@/app/lib/i18n/phrases";
import { OpportunityPublicService } from "@/app/services/public/opportunities";
import { OPPORTUNITY_KINDS, openSummaries, summariesFromRows, type OpportunityKind } from "@/lib/agent-opportunity-cards";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Funding: open tenders, grants and equity funders | Sticks",
  description: "Every open tender, grant and equity funder in one place. Free to browse.",
};

const FIRST = 6;
const STEP = 12;
const ORDER: OpportunityKind[] = ["tenders", "grants", "equity"];

function shown(value: string | string[] | undefined): number {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isFinite(n) && n > FIRST ? Math.floor(n) : FIRST;
}

export default async function FundingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const lists = await Promise.all(
    ORDER.filter((k) => OPPORTUNITY_KINDS.includes(k)).map(async (kind) => ({
      kind,
      items: openSummaries(summariesFromRows(kind, await OpportunityPublicService.rows(kind))),
    })),
  );
  const total = lists.reduce((n, l) => n + l.items.length, 0);
  const counts = Object.fromEntries(lists.map((l) => [l.kind, shown(params[l.kind])]));
  const moreHref = (kind: OpportunityKind) => {
    const q = new URLSearchParams();
    for (const l of lists) if (counts[l.kind] > FIRST || l.kind === kind) q.set(l.kind, String(l.kind === kind ? counts[l.kind] + STEP : counts[l.kind]));
    return `/funding?${q.toString()}#${kind}`;
  };
  // Back to the first six of this list (Ray 2026-12-08: "more but not less").
  const lessHref = (kind: OpportunityKind) => {
    const q = new URLSearchParams();
    for (const l of lists) if (l.kind !== kind && counts[l.kind] > FIRST) q.set(l.kind, String(counts[l.kind]));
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
            {lists.map(({ kind, items }) => (
              <a key={kind} className="chip" href={`#${kind}`}>
                {tx(FUNDING_WORDS[kind].many)} · {items.length}
              </a>
            ))}
          </div>
        </div>
      </section>

      <FundingPitch />

      {lists.map(({ kind, items }) => {
        const n = counts[kind];
        const left = items.length - n;
        return (
          <section key={kind} id={kind} className="frame t-paper" aria-labelledby={`fund-${kind}`}>
            <div className="wrap">
              <h2 id={`fund-${kind}`}>{tx(FUNDING_WORDS[kind].many)}</h2>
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
