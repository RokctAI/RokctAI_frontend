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

import { RiArrowDownSLine, RiShareLine } from "@remixicon/react";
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
/* Ray 2026-12-10: tenders open with the same stock words ("Appointment of a
 * service provider for ..."). Those words go small above; what the tender is
 * actually for stays big, so the card says something in three lines. */
const LEAD = new RegExp(
  "^\\s*((?:(?:the\\s+)?(?:appointment|appoint|procurement|provision|supply|supply\\s+and\\s+delivery|delivery|request\\s+for\\s+(?:proposals?|quotations?|bids?|information)|rfq|rfp|invitation\\s+to\\s+bid|term\\s+contract|panel|tender|bid|for|consulting|engineering|professional|services?|service\\s+providers?|suitable|qualified|competent|experienced|accredited|panel\\s+of|a|an|of|to|and|the|for\\s+the|on\\s+an?\\s+as\\s+and\\s+when\\s+required\\s+basis)[\\s,:-]+)+(?:for|of|to)\\s+(?:the\\s+)?)",
  "i",
);

/** "and" becomes "&" (Ray 2026-12-10). */
const amp = (t: string) => t.replace(/\s+and\s+/gi, " & ");

export function splitLead(raw: string): { lead: string; rest: string } {
  // Ray 2026-12-10: "RFQ50-Service-Provider-for-the-..." reads as words, and a leading RFQ/RFB code goes (the
  // number already sits beside "Tender").
  const about = (/\s/.test(raw.trim()) ? raw : raw.replace(/-+/g, " ")).replace(/^(?:RF[QPB]|BID)\s*\d+\s+/i, "").trim();
  const m = about.match(LEAD);
  if (!m) return { lead: "", rest: amp(about) };
  const rest = about.slice(m[0].length).trim();
  // Keep a sensible headline: never leave less than three words big.
  if (rest.split(/\s+/).length < 3 || m[1].trim().split(/\s+/).length < 2) return { lead: "", rest: amp(about) };
  // Ray 2026-12-10: say it short. "Appointment of a service provider for the" -> "Service provider for".
  const lead = m[1]
    .trim()
    .replace(/^(?:the\s+)?appoint(?:ment)?\s+(?:of\s+)?(?:an?\s+)?(?:suitable\s+|qualified\s+|competent\s+|experienced\s+)*/i, "")
    .replace(/\s+the$/i, "");
  const low = lead.toLowerCase();
  return { lead: amp(low.charAt(0).toUpperCase() + low.slice(1)), rest: amp(rest) };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Ray 2026-12-10: "Closes 10 Dec"; the year shows only when it is not this year.
export function shortDate(iso: string, now: Date = new Date()): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  const day = `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]}`;
  return Number(m[1]) === now.getFullYear() ? day : `${day} ${m[1]}`;
}

export function FundingCard({ item }: { item: OpportunitySummary }) {
  const href = opportunityHref(item.kind, item.slug);
  // Ray 2026-12-10 "not consistent": the closing date always gets its own line.
  const meta = item.kind === "equity" ? [item.reference] : [item.organization];
  const closes = item.kind !== "equity" && item.deadline ? `${tx("Closes")} ${shortDate(item.deadline)}` : null;
  // Ray 2026-12-08: the tender number sits in the kind row, beside "Tender".
  const number = item.kind === "equity" ? "" : item.reference;
  const { lead, rest } = splitLead(item.about);
  // Ray 2026-12-10: the arrow stays for text still too long for three lines.
  const long = rest.length > 50;
  const openId = `fund-open-${item.kind}-${item.slug}`.replace(/[^A-Za-z0-9_-]/g, "-");
  return (
    <article className="match fund-card">
      {long ? <input type="checkbox" id={openId} className="fund-more-toggle" hidden /> : null}
      <span className="kind">
        {tx(FUNDING_WORDS[item.kind].one)}
        {number ? <span className="fund-ref"> · {number}</span> : null}
      </span>
      <Link href={href} className="fund-about">
        {lead ? <small className="fund-lead">{lead}</small> : null}
        <b lang="en">{rest}</b>
      </Link>
      {long ? (
        <label htmlFor={openId} className="fund-expand" role="button" aria-label={tx("Show all")}>
          <RiArrowDownSLine aria-hidden="true" />
        </label>
      ) : null}
      <span className="meta">{meta.filter(Boolean).join(" · ")}</span>
      {closes ? <span className="meta fund-closes">{closes}</span> : null}
      <Link href={`${href}#share`} className="fund-share" aria-label={tx("Share")}>
        <RiShareLine aria-hidden="true" />
      </Link>
    </article>
  );
}

/** The pitch: hours of checking by hand, or a Stick that does it for you. */
const PITCH: Record<string, [string, string]> = {
  tenders: ["Finding is free. A Stick bids for you.",
    "Accept a tender you like. Your Stick reads the documents, attaches your compliance files, fills the forms, prices the bid and submits once you approve."],
  grants: ["Finding is free. A Stick applies for you.",
    "Accept a grant you like. Your Stick checks you qualify, gathers the documents, drafts the application and sends it once you approve."],
  equity: ["Hours of checking. Or none.",
    "A Stick checks these for you every morning and only brings the ones that fit. You tap Approve or Decline."],
};

export function FundingPitch({ kind = "tenders" }: { kind?: string }) {
  const [h, p] = PITCH[kind] ?? PITCH.tenders;
  return (
    <section className="frame t-green" aria-labelledby="fund-pitch-h">
      <div className="wrap split mid">
        <div className="words">
          {/* Ray 2026-12-11: finding is free; a Stick bids for you once you accept. */}
          <h2 id="fund-pitch-h">{tx(h)}</h2>
          <p>{tx(p)}</p>
          <div className="cta-row">
            <Link className="btn btn-line on-ink" href="/#get">{tx("Get a Stick")}</Link>
          </div>
        </div>
        <StickFigure look={LOOKS.tendersOfficer} mood="happy" id="st-fund" className="fig fig-pain" />
      </div>
    </section>
  );
}

/* Where the Stick's Accept leads (Ray 2026-12-08): what a Stick does for a
 * tenderer or entrepreneur, then an offer to try one (sign-up). */
const STICK_HELP: Record<string, { h: string; points: string[] }> = {
  tenders: {
    h: "What your Stick does once you accept",
    points: [
      "Reads every document and tells you bid or no-bid: missed briefings, requirements you can't meet, work that won't pay.",
      "Attaches your tax clearance, CSD and B-BBEE files, and flags any that expire before the closing date.",
      "Writes your answers in the buyer's own words and fills the SBD forms.",
      "Prices the bid, checks VAT and preference points, and submits once you approve.",
    ],
  },
  grants: {
    h: "What a Stick does for an entrepreneur",
    points: [
      "Checks if you qualify before you spend a day on it.",
      "Gathers the documents the funder asks for.",
      "Drafts the application from your real numbers.",
      "Tracks the deadline and the reporting after you win.",
    ],
  },
  equity: {
    h: "What a Stick does for a founder",
    points: [
      "Finds funders that back your stage and industry.",
      "Prepares your pitch and the numbers they will ask for.",
      "Drafts the first email to the funder.",
      "Keeps track of who replied and what comes next.",
    ],
  },
};

export function FundingStickHelp({ kind, signUp }: { kind: string; signUp: string }) {
  const help = STICK_HELP[kind] ?? STICK_HELP.tenders;
  return (
    <section id="stick-help" className="frame t-paper fund-help" aria-labelledby="stick-help-h">
      <div className="wrap">
        <h2 id="stick-help-h" style={{ fontSize: "clamp(28px,3.4vw,44px)" }}>{tx(help.h)}</h2>
        <ul className="fund-help-list">
          {help.points.map((p) => (
            <li key={p}>{tx(p)}</li>
          ))}
        </ul>
        <a className="btn btn-ink" href={signUp}>{tx("Try a Stick")}</a>
      </div>
    </section>
  );
}
