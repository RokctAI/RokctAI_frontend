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

// usesticks.com/funding (agent_sdk 1.37.0; Ray 2026-12-08, design approved
// the same day): every open tender, grant and equity funder, free to browse.
// It is the first layer: people see how long the search takes by hand, and
// a Stick gives them that time back. Shared pieces of the list and the
// detail page: the site's header and footer around a page, one card, and
// the green pitch frame.

import "./sticks-landing.css";
import "./funding.css";

import { RiShareLine } from "@remixicon/react";
import Link from "next/link";
import type { ReactNode } from "react";

import { LOOKS, StickFigure } from "./sticks-art";
import { STICKS_FOOTER } from "./sticks-landing-config";
import { FooterApps, SticksHeader } from "./sticks-landing.client";
import { downloadHref } from "./sticks-sources";
import { loadDownloads } from "./sticks-sources.server";
import { sticksFontClassName } from "./sticks-fonts";

import { tx } from "@/app/lib/i18n/phrases";
import { SiteCredit } from "@/components/custom/site-credit";
import { opportunityHref, type OpportunityKind, type OpportunitySummary } from "@/lib/agent-opportunity-cards";

/** A kind's heading and its one-item word. */
export const FUNDING_WORDS: Record<OpportunityKind, { many: string; one: string }> = {
  tenders: { many: "Tenders", one: "Tender" },
  grants: { many: "Grants", one: "Grant" },
  equity: { many: "Equity funders", one: "Equity funder" },
};

/** The site's own header and footer around a funding page. */
export async function FundingFrame({ children }: { children: ReactNode }) {
  const downloads = await loadDownloads();
  const links = {
    android: downloadHref(downloads, "android"),
    windows: downloadHref(downloads, "windows"),
    chrome: downloadHref(downloads, "chrome"),
  };
  return (
    <div className={`stx fund ${sticksFontClassName}`}>
      <SticksHeader links={links} />
      <main id="top">{children}</main>
      <footer className="foot">
        <div className="wrap">
          <SiteCredit as="span" siteName={STICKS_FOOTER.siteName} className="credit" />
          <FooterApps links={links} />
          <b>{tx(STICKS_FOOTER.site)}</b>
        </div>
      </footer>
    </div>
  );
}

/** One opportunity: what it is about big, who and when small, a share button. */
export function FundingCard({ item }: { item: OpportunitySummary }) {
  const href = opportunityHref(item.kind, item.slug);
  const meta = item.kind === "equity"
    ? [item.reference]
    : [item.organization, item.deadline ? `${tx("Closes")} ${item.deadline}` : null];
  // Ray 2026-12-08: the tender number sits in the kind row, beside "Tender".
  const number = item.kind === "equity" ? "" : item.reference;
  return (
    <article className="match fund-card">
      <span className="kind">
        {tx(FUNDING_WORDS[item.kind].one)}
        {number ? <span className="fund-ref"> · {number}</span> : null}
      </span>
      <Link href={href} className="fund-about">
        <b>{item.about}</b>
      </Link>
      <span className="meta">{meta.filter(Boolean).join(" · ")}</span>
      <Link href={`${href}#share`} className="fund-share" aria-label={tx("Share")}>
        <RiShareLine aria-hidden="true" />
      </Link>
    </article>
  );
}

/** The pitch: hours of checking by hand, or a Stick that does it for you. */
export function FundingPitch() {
  return (
    <section className="frame t-green" aria-labelledby="fund-pitch-h">
      <div className="wrap split mid">
        <div className="words">
          <h2 id="fund-pitch-h">{tx("Hours of checking. Or none.")}</h2>
          <p>{tx("A Stick checks these for you every morning and only brings the ones that fit. You tap Approve or Decline.")}</p>
          <div className="cta-row">
            <Link className="btn btn-line on-ink" href="/#get">{tx("Get a Stick")}</Link>
          </div>
        </div>
        <StickFigure look={LOOKS.tendersOfficer} mood="happy" id="st-fund" className="fig fig-pain" />
      </div>
    </section>
  );
}
