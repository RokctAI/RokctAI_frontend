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

// usesticks.com/funding/<tenders|grants|equity>/<slug> (agent_sdk 1.37.0):
// one opportunity. What it is about leads; the reference sits small. Then
// the facts the feed carries (closing, briefing, where, contact, how to
// submit), every document, the source link, the share card and the pitch.
// An unknown slug goes back to /funding.

import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { FundingOffer } from "@/components/custom/landing/funding-offer.client";
import { FundingFrame, FundingPitch, FundingStickHelp, FUNDING_WORDS } from "@/components/custom/landing/funding";
import { STICKS_SIGN_UP } from "@/components/custom/landing/sticks-landing-config";
import { FundingShare } from "@/components/custom/landing/funding-share.client";
import { tx } from "@/app/lib/i18n/phrases";
import { OpportunityPublicService } from "@/app/services/public/opportunities";
import {
  aboutOf,
  cardForSlug,
  isClosed,
  isOpportunityKind,
  opportunityHref,
  type OpportunityKind,
} from "@/lib/agent-opportunity-cards";

export const revalidate = 3600;

type Params = { type: string; slug: string };

async function load(params: Promise<Params>) {
  const { type, slug } = await params;
  if (!isOpportunityKind(type)) return null;
  const row = await OpportunityPublicService.bySlug(type, slug);
  const card = cardForSlug(type, slug, row);
  return card && row ? { kind: type as OpportunityKind, row, card, ...aboutOf(type, row) } : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const hit = await load(params);
  if (!hit) return { title: "Funding | Sticks" };
  const image = `${opportunityHref(hit.kind, hit.card.slug)}/card`;
  return {
    title: `${hit.about} | Sticks`,
    description: [hit.card.organization, hit.card.deadline ? `Closes ${hit.card.deadline}` : null].filter(Boolean).join(" · "),
    openGraph: { images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

const NA = /^(n\/?a|none|see documents|)$/i;
const val = (v: unknown) => (typeof v === "string" && !NA.test(v.trim()) ? v.trim() : "");

/** The facts worth a line, in the order a bidder reads them. */
function facts(kind: OpportunityKind, row: Record<string, any>): { label: string; value: string; href?: string }[] {
  if (kind === "equity") {
    return [
      { label: "Stage", value: val(row.funding_type) },
      { label: "Industry", value: val(row.industry) },
      { label: "Where", value: val(row.territory) || val(row.country) },
      { label: "Type", value: val(row.funder_type) },
      { label: "Contact", value: val(row.contact_person) },
    ].filter((f) => f.value);
  }
  const briefing = val(row.is_there_a_briefing_session) === "Yes"
    ? [val(row.briefing_date_and_time), val(row.is_it_compulsory) === "Yes" ? "compulsory" : "not compulsory"].filter(Boolean).join(", ")
    : "";
  const teams = val(row.briefing_teams_link);
  return [
    { label: "Closes", value: val(row.closing_date) },
    { label: "Issued by", value: val(row.institution) || val(row.organization) },
    { label: "Type", value: val(row.tender_type) },
    { label: "Category", value: val(row.category) },
    { label: "Province", value: val(row.province) },
    { label: "Where", value: val(row.place_required) },
    { label: "Briefing", value: briefing },
    { label: "Briefing venue", value: teams ? `Online (Teams): ${teams}` : val(row.briefing_venue) },
    { label: "Submit online", value: val(row.esubmission) },
    { label: "How to submit", value: val(row.conditions) },
    { label: "Bid valid for", value: val(row.validity_days) ? `${val(row.validity_days)} days` : "" },
    { label: "Contact", value: [val(row.contact_person), val(row.email), val(row.telephone)].filter(Boolean).join(" · ") },
    { label: "Grant amount", value: val(row.amount) || val(row.funding_amount) },
  ].filter((f) => f.value);
}

// Ray 2026-12-08: we never link to where we found an opportunity (eTenders,
// a municipality's site). The only outside links are the documents, a
// grant's application link and an equity funder's website.
function outsideLink(kind: OpportunityKind, row: Record<string, any>): { label: string; url: string } | null {
  const url = (v: unknown) => (/^https?:\/\//.test(val(v)) ? val(v) : "");
  // Ray 2026-12-10: never send people to where we found it; an apply link that is the source page is no link.
  if (kind === "grants" && url(row.applying_link) && url(row.applying_link) !== url(row.source)) return { label: "Apply for this grant", url: url(row.applying_link) };
  if (kind === "equity" && url(row.website)) return { label: "Visit the funder", url: url(row.website) };
  return null;
}

function documents(row: Record<string, any>): { title: string; url: string }[] {
  if (Array.isArray(row.documents)) {
    return row.documents.filter((d: any) => d && typeof d.url === "string").map((d: any) => ({ title: String(d.title || d.url), url: d.url }));
  }
  const md = typeof row.tender_documents === "string" ? row.tender_documents : "";
  return [...md.matchAll(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g)].map((m) => ({ title: m[1], url: m[2] }));
}

export default async function FundingItemPage({ params }: { params: Promise<Params> }) {
  const hit = await load(params);
  if (!hit) redirect("/funding");
  const { kind, row, card, about, reference } = hit;
  const closed = isClosed(card.deadline);
  const docs = documents(row);
  const outside = outsideLink(kind, row);
  const lines = facts(kind, row);
  const href = opportunityHref(kind, card.slug);

  return (
    <FundingFrame>
      <section className="frame t-paper hero" aria-labelledby="item-h">
        <div className="wrap">
          <a className="fund-back" href="/funding">← {tx("All funding")}</a>
          <span className="chip">{tx(FUNDING_WORDS[kind].one)}{closed ? ` · ${tx("Closed")}` : ""}</span>
          <h1 id="item-h" style={{ marginTop: 16 }}>{about}</h1>
          {reference ? <p className="lede">{reference}</p> : null}
          <dl className="fund-facts">
            {lines.map((f) => (
              <div key={f.label}>
                <dt>{tx(f.label)}</dt>
                <dd>{f.href ? <a href={f.href} rel="noopener" target="_blank">{f.value}</a> : f.value}</dd>
              </div>
            ))}
          </dl>
          {docs.length > 0 ? (
            <>
              <h2 style={{ marginTop: 36, fontSize: "clamp(24px,3vw,36px)" }}>{tx("Documents")}</h2>
              <ol className="fund-docs">
                {docs.map((d) => (
                  <li key={d.url}>
                    <a href={d.url} rel="noopener" target="_blank">{d.title}</a>
                  </li>
                ))}
              </ol>
            </>
          ) : null}
          <div className="fund-actions">
            {outside ? (
              <a className="btn btn-ink btn-sm" href={outside.url} rel="noopener" target="_blank">
                {tx(outside.label)}
              </a>
            ) : null}
            <a className="btn btn-line btn-sm" href="/funding">{tx("All funding")}</a>
          </div>
        </div>
      </section>

      <section id="share" className="frame t-paper" aria-labelledby="share-h">
        <div className="wrap">
          <h2 id="share-h" style={{ fontSize: "clamp(24px,3vw,36px)" }}>{tx("Share this")} {tx(FUNDING_WORDS[kind].one.toLowerCase())}</h2>
          <FundingShare card={`${href}/card`} page={href} title={about} />
          <p style={{ marginTop: 20 }}><a className="fund-back" href="/funding">← {tx("All funding")}</a></p>
        </div>
      </section>

      <FundingStickHelp kind={kind} signUp={STICKS_SIGN_UP} />
      <FundingPitch kind={kind} />
      <FundingOffer ask={OFFER_ASK[kind]} />
    </FundingFrame>
  );
}

const OFFER_ASK: Record<string, string> = {
  tenders: "Want me to get the documents ready for you?",
  grants: "Want me to check if you qualify and start the application?",
  equity: "Want me to prepare your pitch for this funder?",
};
