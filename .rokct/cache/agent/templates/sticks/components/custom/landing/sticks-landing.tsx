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

// The Sticks landing at `/` (agent_sdk 1.25.0, app_type sticks; the
// ad-style page since 1.35.0, Ray approved the renders on 2026-12-08:
// sticks-web docs/redesign-ad-style). Every section is one ad frame: a
// full-width flat colour block, one big line, one small line and a real
// Stick. In order: the header (with the EN | AF toggle), the hero with the
// app's splash coffee scene, the pain, the ask, Hire for the job, then the
// feature frames Ray kept (the live feed, Try an ask, Between Sticks, Inside
// the app, the house rule, the apps, What's underneath), Three steps, the end card and the footer.
//
// Server component: the release and the tour listing are read here
// (sticks-sources.server.ts, cached for an hour) and handed down; the
// header, the feed ticker, the ask and the end card's stickers are the
// client islands in sticks-landing.client.tsx. Every word is
// sticks-landing-config.ts's, the drawings sticks-art.tsx's, the tokens
// sticks-landing.css's (scoped to .stx), the faces sticks-fonts.ts's. Icons
// are Remixicon. Every download goes through this site's /download/<platform>
// route, never a GitHub link. The footer carries no maker credit.

import "./sticks-landing.css";

import {
  RiAndroidFill,
  RiArrowLeftRightLine,
  RiBook2Line,
  RiGovernmentLine,
  RiMapPin2Line,
  RiScales3Line,
  RiTeamLine,
  RiTimerLine,
  RiHandHeartLine,
  RiInboxArchiveLine,
  RiInformationLine,
  RiKey2Line,
  RiSpyLine,
  RiUserForbidLine,
  RiChromeFill,
} from "@remixicon/react";
import type { CSSProperties, ReactNode } from "react";

import { LOOKS, StickFigure, StickHead } from "./sticks-art";
import { SplashScene } from "./splash-scene.client";
import { GalleryScroll } from "./gallery-scroll.client";
import "@/app/styles/rokct-marquee.css";
import { SiteCredit } from "@/components/custom/site-credit";
import {
  STICKS_APPS,
  STICKS_ASK,
  STICKS_ASK_AD,
  STICKS_BETWEEN,
  STICKS_DOWNLOAD,
  STICKS_FEED,
  STICKS_FOOTER,
  STICKS_FOOTER_LINKS,
  STICKS_GALLERY,
  STICKS_HERO,
  STICKS_HOW,
  STICKS_MEET,
  STICKS_PAIN,
  STICKS_PRICING,
  STICKS_UNDER,
  fill,
  planSignUpHref,
  roleSignUpHref,
  STICKS_RULES,
} from "./sticks-landing-config";
import { CardsReveal, FooterApps, PlanPrice, SticksAsk, SticksEndCard, SticksFeed, SticksHeader, TenderAccept } from "./sticks-landing.client";
import { downloadHref, tourScreen, type Downloads, type TourScreen } from "./sticks-sources";
import { loadDownloads, loadPriceRates, loadSticksPlans, loadTourScreens, visitorCountry } from "./sticks-sources.server";

import { tx } from "@/app/lib/i18n/phrases";

function I({ children }: { children: ReactNode }) {
  return <i aria-hidden="true">{children}</i>;
}

function Phone({ shot, alt, eager }: { shot: TourScreen; alt: string; eager?: boolean }) {
  // Plain <img>s: the screens are the app's tour captures on GitHub, so they
  // follow every merge of the app without a rebuild of this site. The light
  // and the dark capture are both in the markup and the theme class picks
  // one (.l / .d in the CSS); a step with no dark capture yet shows its
  // light one in both themes. `eager` is for the gallery, whose row scrolls
  // sideways where a lazy image may never be asked for.
  const loading = eager ? "eager" : "lazy";
  return (
    <div className="phone">
      {shot.light ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={shot.dark ? "l" : undefined} src={shot.light} alt={alt} width={1080} height={1920} loading={loading} decoding="async" />
      ) : null}
      {shot.dark ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="d" src={shot.dark} alt={alt} width={1080} height={1920} loading={loading} decoding="async" />
      ) : null}
    </div>
  );
}

const RULE_ICONS = { "user-forbid": RiUserForbidLine, key: RiKey2Line, "hand-heart": RiHandHeartLine } as const;
const LINE_ICONS = { swap: RiArrowLeftRightLine, inbox: RiInboxArchiveLine, spy: RiSpyLine } as const;
const UNDER_ICONS = { books: RiBook2Line, team: RiTeamLine, limits: RiScales3Line, za: RiMapPin2Line, tender: RiGovernmentLine, clock: RiTimerLine } as const;

/** Today's Windows mark: four flat panes (Ray, 2026-12-08: not the old tilted flag). */
function WindowsMark() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">
      <path fill="currentColor" d="M2 2h9.5v9.5H2zM12.5 2H22v9.5h-9.5zM2 12.5h9.5V22H2zM12.5 12.5H22V22h-9.5z" />
    </svg>
  );
}

/** Our own /download/<platform> route (app/download), never the GitHub URL. */
function DownloadRow({ downloads, onInk = false }: { downloads: Downloads; onInk?: boolean }) {
  const soon = downloads.state === "none";
  const platforms = [
    { key: "android", label: STICKS_DOWNLOAD.android, icon: <RiAndroidFill />, href: downloadHref(downloads, "android"), cls: "btn btn-go" },
    { key: "windows", label: STICKS_DOWNLOAD.windows, icon: <WindowsMark />, href: downloadHref(downloads, "windows"), cls: onInk ? "btn btn-line on-ink" : "btn btn-line" },
    { key: "chrome", label: STICKS_DOWNLOAD.chrome, icon: <RiChromeFill />, href: downloadHref(downloads, "chrome"), cls: onInk ? "btn btn-line on-ink" : "btn btn-line" },
  ];
  // Android on a phone shows the short label; the full one ran off the button (queue 56).
  const label = (p: (typeof platforms)[number]) =>
    p.key === "android" ? (
      <>
        <span className="wide-only">{tx(p.label)}</span>
        <span className="narrow-only">{tx(STICKS_DOWNLOAD.androidShort)}</span>
      </>
    ) : (
      tx(p.label)
    );
  const button = (p: (typeof platforms)[number], extra: string) =>
    p.href ? (
      <a key={p.key} className={p.cls + extra} href={p.href} rel="noopener" data-download={p.key} aria-label={tx(p.label)}>
        <I>{p.icon}</I>
        {label(p)}
      </a>
    ) : (
      <span key={p.key} className={`${p.cls}${extra} is-soon`} aria-disabled="true" data-download={p.key}>
        <I>{p.icon}</I>
        {label(p)}
      </span>
    );
  return (
    <div className="dl">
      <div className="cta-row">
        {platforms.map((p) => button(p, p.key === "android" ? "" : " wide-only"))}
        {/* Phones (Ray, 2026-12-13): every platform is an icon like the footer; the phone's own (Android) is the one opened out. */}
        {platforms.filter((p) => p.key !== "android").map((p) => {
          const cls = onInk ? "dl-logo on-ink narrow-only" : "dl-logo narrow-only";
          return p.href ? (
            <a key={`${p.key}-logo`} className={cls} href={p.href} rel="noopener" data-download={p.key} aria-label={tx(p.label)} title={tx(p.label)}>
              {p.icon}
            </a>
          ) : (
            <span key={`${p.key}-logo`} className={`${cls} is-soon`} aria-disabled="true" data-download={p.key} aria-label={tx(p.label)} title={tx(p.label)}>
              {p.icon}
            </span>
          );
        })}
      </div>
      {soon ? (
        <p className="dl-note">
          {tx(STICKS_DOWNLOAD.soonNote)}{" "}
          <a href="/download/android" rel="noopener">
            {tx(STICKS_DOWNLOAD.watch)}
          </a>
        </p>
      ) : null}
    </div>
  );
}

/** One ad frame: a flat colour block with its big line and small line. */
function Frame({
  id,
  tone,
  labelledBy,
  className,
  children,
}: {
  id?: string;
  tone: "paper" | "red" | "green" | "yellow" | "ink" | "blue";
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`frame t-${tone}${className ? ` ${className}` : ""}`} aria-labelledby={labelledBy}>
      <div className="wrap">{children}</div>
    </section>
  );
}

function Words({ id, title, body }: { id: string; title: string; body: string }) {
  return (
    <div className="words rise">
      <h2 id={id}>{tx(title)}</h2>
      <p>{tx(body)}</p>
    </div>
  );
}

const joined = (p: { before: string; mark: string; after: string }) => `${p.before}${p.mark}${p.after}`;

export async function SticksLanding({ fontClassName }: { fontClassName: string }) {
  const country = await visitorCountry();
  const [downloads, tour, plans, rates] = await Promise.all([loadDownloads(), loadTourScreens(), loadSticksPlans(), loadPriceRates(country)]);
  const screen = (step: string) => tourScreen(step, tour);
  // A step the app's tour no longer captures (its listing is known and does
  // not name it) is left out of the gallery, rather than drawn as a broken
  // picture.
  const listed = (step: string) => Object.keys(tour.light).length === 0 || step in tour.light;
  const appLinks = {
    android: downloadHref(downloads, "android"),
    windows: downloadHref(downloads, "windows"),
    chrome: downloadHref(downloads, "chrome"),
  };

  return (
    <div className={`stx ${fontClassName}`}>
      <SticksHeader links={appLinks} country={country} />
      <CardsReveal />

      <main id="top">
        {/* HERO: the big line, the downloads and the splash coffee scene. */}
        <section className="frame t-paper hero" aria-labelledby="hero-h">
          <div className="wrap split">
            <div className="hero-copy">
              <h1 id="hero-h">{tx(STICKS_HERO.title)}</h1>
              <p className="lede">{tx(STICKS_HERO.lede)}</p>
              <DownloadRow downloads={downloads} />
            </div>
            <div className="hero-art">
              <SplashScene label={STICKS_HERO.sceneLabel} />
            </div>
          </div>
        </section>

        {/* PAIN */}
        <Frame tone="red" labelledBy="pain-h">
          <div className="split">
            <Words id="pain-h" title={STICKS_PAIN.title} body={STICKS_PAIN.body} />
            <StickFigure look={LOOKS.owner} mood="worried" id="st-owner" className="fig fig-pain" />
          </div>
        </Frame>

        {/* ASKS: the tender card */}
        <Frame id="asks" tone="green" labelledBy="asks-h">
          <div className="split mid">
            <Words id="asks-h" title={STICKS_ASK_AD.title} body={STICKS_ASK_AD.body} />
            <TenderAccept />
          </div>
        </Frame>

        {/* HIRE FOR THE JOB */}
        <Frame id="does" tone="yellow" labelledBy="meet-h">
          <Words id="meet-h" title={STICKS_MEET.title} body={STICKS_MEET.body} />
          {/* One row of tall role cards that scrolls by itself, the cards
            supacharge.school's tutors use (Ray, 2026-12-08). Three copies:
            the base marquee travels one third. Hover pauses it; reduced
            motion stops it and the row scrolls by hand. */}
        <div className="roles-row group" role="region" aria-label={STICKS_MEET.title}>
          <div className="rokct-marquee rokct-marquee-track roles-track" style={{ "--rokct-marquee-duration": "48s" } as CSSProperties}>
            {[0, 1, 2].map((copy) => (
              <ul key={copy} className="roles" aria-hidden={copy > 0 || undefined}>
                {STICKS_MEET.roles.map((r, i) => (
                  <li className={`role-card k${i % 6}`} key={r.role} tabIndex={copy > 0 ? -1 : 0} aria-label={copy > 0 ? undefined : `${r.role}: ${r.duty}`}>
                    <div className="role-flip">
                      <div className="role-front">
                        <span className="role-badge">{tx(STICKS_MEET.badge)}</span>
                        <StickFigure look={LOOKS[r.look]} id={`st-${r.look}-${copy}`} className="fig" gesture />
                        <div className="role-foot">
                          <h3>{tx(r.role)}</h3>
                          <p>{tx(r.duty)}</p>
                        </div>
                      </div>
                      <div className="role-back">
                        <h3>{tx(r.role)}</h3>
                        <p className="role-week">{tx(STICKS_MEET.weekTitle)}</p>
                        <ul>
                          {r.week.map((w) => (
                            <li key={w}>{tx(w)}</li>
                          ))}
                        </ul>
                        <a className="role-cta" href={roleSignUpHref(r.role)} tabIndex={copy > 0 ? -1 : undefined}>
                          {tx(STICKS_MEET.cta)}
                        </a>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        </Frame>

        {/* THE LIVE FEED */}
        <Frame id="feed" tone="green" labelledBy="feed-h">
          <div className="split mid">
            <div className="words rise">
              <h2 id="feed-h">{tx(joined(STICKS_FEED))}</h2>
              <p>{tx(STICKS_FEED.paragraphs[0])}</p>
            </div>
            <div className="board rise" aria-label={STICKS_FEED.boardLabel}>
              <div className="board-top">
                <b>{tx(STICKS_FEED.board)}</b>
                <span className="live">{tx(STICKS_FEED.live)}</span>
              </div>
              <div className="shifts">
                {STICKS_FEED.team.map((t) => (
                  <div className={`shift ${t.state}`} key={t.name}>
                    <StickHead stick={t.stick} size={44} mood={t.state === "off" ? "sleep" : "calm"} />
                    {tx(t.name)}
                    <span className="st">{tx(t.label)}</span>
                  </div>
                ))}
              </div>
              <SticksFeed />
              <div className="demo-note">
                <I>
                  <RiInformationLine />
                </I>
                {tx(STICKS_FEED.note)}
              </div>
            </div>
          </div>
        </Frame>

        {/* TRY AN ASK */}
        <Frame tone="paper" labelledBy="try-h">
          <div className="split mid">
            <div className="words rise">
              <h2 id="try-h">{tx(joined(STICKS_ASK))}</h2>
              <p>{tx(STICKS_ASK.paragraphs[0])}</p>
              <StickFigure look={LOOKS.tendersOfficer} mood="happy" id="st-try" className="fig fig-side" />
            </div>
            <SticksAsk />
          </div>
        </Frame>

        {/* BETWEEN STICKS */}
        <Frame tone="yellow" labelledBy="bw-h">
          <div className="split">
            <div className="words rise">
              <h2 id="bw-h">{tx(joined(STICKS_BETWEEN))}</h2>
              <p>{tx(STICKS_BETWEEN.body)}</p>
              <ul className="lines">
                {STICKS_BETWEEN.lines.map((line) => {
                  const Icon = LINE_ICONS[line.icon as keyof typeof LINE_ICONS];
                  return (
                    <li className={line.never ? "line never" : "line"} key={line.title}>
                      <I>
                        <Icon />
                      </I>
                      <div>
                        <b>{tx(line.title)}</b>
                        <span>{tx(line.body)}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="bw-phones rise">
              {STICKS_BETWEEN.screens.map((s) => (
                <figure key={s.step}>
                  <Phone shot={screen(s.step)} alt={s.alt} />
                  <figcaption>{tx(s.caption)}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </Frame>

        {/* INSIDE THE APP */}
        <section className="frame t-ink gallery" aria-labelledby="gal-h">
          <div className="wrap">
            <Words id="gal-h" title={STICKS_GALLERY.title} body={STICKS_GALLERY.body} />
          </div>
          <GalleryScroll label={STICKS_GALLERY.label}>
            {STICKS_GALLERY.screens.filter((s) => listed(s.step)).map((s) => (
              <figure key={s.step}>
                <Phone shot={screen(s.step)} alt={`${s.title}: ${s.body}`} eager />
                <figcaption>
                  <b>{tx(s.title)}</b>
                  <span>{tx(s.body)}</span>
                </figcaption>
              </figure>
            ))}
          </GalleryScroll>
        </section>

        {/* THE HOUSE RULE */}
        <Frame tone="red" labelledBy="rules-h">
          <div className="split">
            <div className="words rise">
              <h2 id="rules-h">
                {tx(STICKS_RULES.title[0])} {tx(STICKS_RULES.title[1])}
              </h2>
              <ul className="rule-list">
                {STICKS_RULES.rules.map((rule) => {
                  const Icon = RULE_ICONS[rule.icon];
                  return (
                    <li className="rule" key={rule.title}>
                      <I>
                        <Icon />
                      </I>
                      <div>
                        <b>{tx(rule.title)}</b>
                        <span>{tx(rule.body)}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <StickFigure look={LOOKS.secretary} mood="happy" id="st-rule" className="fig fig-pain" />
          </div>
        </Frame>

        {/* APPS: overlapping real logos, then the count (Ray 2026-12-11, render approved) */}
        <Frame id="apps" tone="blue" labelledBy="apps-h">
          <Words id="apps-h" title={STICKS_APPS.title} body={STICKS_APPS.body} />
          <div className="apps-row rise">
            <ul className="apps-stack">
              {STICKS_APPS.apps.map((a) => (
                <li key={a.key}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/apps/${a.key}.svg`} alt={a.name} width={56} height={56} loading="eager" decoding="sync" />
                </li>
              ))}
            </ul>
            <span className="apps-more" aria-label={fill(tx(STICKS_APPS.more), { count: STICKS_APPS.count })}>+{STICKS_APPS.count}</span>
          </div>
        </Frame>

        {/* WHAT'S UNDERNEATH: what a Stick works inside (Ray 2026-12-19) */}
        <Frame id="under" tone="green" labelledBy="under-h">
          <Words id="under-h" title={STICKS_UNDER.title} body={STICKS_UNDER.body} />
          <ul className="under-grid">
            {STICKS_UNDER.items.map((item) => {
              const Icon = UNDER_ICONS[item.icon];
              return (
                <li className="rule" key={item.title}>
                  <I>
                    <Icon />
                  </I>
                  <div>
                    <b>{tx(item.title)}</b>
                    <span>{tx(item.body)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </Frame>

        {/* HOW IT WORKS */}
        <Frame id="how" tone="paper" labelledBy="how-h">
          <h2 id="how-h" className="rise">
            {tx(STICKS_HOW.title)}
          </h2>
          <ol className="steps">
            {STICKS_HOW.steps.map((step, i) => (
              <li className="step rise" key={step.title}>
                <span className="num" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3>{tx(step.title)}</h3>
                  <p>{tx(step.body)}</p>
                </div>
              </li>
            ))}
          </ol>
        </Frame>

        {/* PRICING: live from the hub's catalogue; hidden when it has no Sticks plan */}
        {plans.length > 0 && (
          <Frame id="pricing" tone="yellow" labelledBy="price-h">
            <Words id="price-h" title={STICKS_PRICING.title} body={STICKS_PRICING.body} />
            <ul className="plans">
              {plans.map((p) => (
                <li className="plan rise" key={p.name}>
                  <h3>{tx(p.name)}</h3>
                  <PlanPrice cost={p.cost} currency={p.currency} rates={rates} country={country}
                    per={tx(STICKS_PRICING.per[p.interval] ?? STICKS_PRICING.per.Month)} />
                  {p.trialDays > 0 && <p className="plan-trial">{tx(fill(STICKS_PRICING.trial, { days: String(p.trialDays) }))}</p>}
                  <ul className="plan-facts">
                    {!p.free && <li>{tx(STICKS_PRICING.shared)}</li>}
                    {p.storageGb !== null && <li>{tx(fill(STICKS_PRICING.storage, { gb: String(p.storageGb) }))}</li>}
                    {p.tenders && <li>{tx(STICKS_PRICING.tenders)}</li>}
                  </ul>
                  <a className="btn btn-ink" href={planSignUpHref(p.name)}>
                    {tx(p.free ? STICKS_PRICING.ctaFree : STICKS_PRICING.cta)}
                  </a>
                </li>
              ))}
            </ul>
          </Frame>
        )}

        {/* THE END CARD */}
        <section id="get" className="frame t-ink end" aria-labelledby="end-h">
          <div className="wrap">
            {/* No download row here: at the bottom the downloads are the footer's app icons only (Ray 2026-12-18). */}
            <SticksEndCard />
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <SiteCredit as="span" siteName={STICKS_FOOTER.siteName} className="credit" />
          <FooterApps links={appLinks} />
          <nav className="foot-links" aria-label={tx(STICKS_FOOTER.siteName)}>
            {STICKS_FOOTER_LINKS.map((l) => (
              <a key={l.href} href={l.href}>
                {tx(l.label)}
              </a>
            ))}
          </nav>
          <b>{tx(STICKS_FOOTER.site)}</b>
        </div>
      </footer>
    </div>
  );
}
