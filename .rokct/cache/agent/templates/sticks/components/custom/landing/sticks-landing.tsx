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
// the app, the house rule), Three steps, the end card and the footer.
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
  RiHandHeartLine,
  RiInboxArchiveLine,
  RiInformationLine,
  RiKey2Line,
  RiSpyLine,
  RiUserForbidLine,
  RiWindowsFill,
} from "@remixicon/react";
import type { ReactNode } from "react";

import { LOOKS, SplashScene, StickFigure, StickHead } from "./sticks-art";
import {
  STICKS_ASK,
  STICKS_ASK_AD,
  STICKS_BETWEEN,
  STICKS_DOWNLOAD,
  STICKS_FEED,
  STICKS_FOOTER,
  STICKS_GALLERY,
  STICKS_HERO,
  STICKS_HOW,
  STICKS_MEET,
  STICKS_PAIN,
  STICKS_RULES,
} from "./sticks-landing-config";
import { SticksAsk, SticksEndCard, SticksFeed, SticksHeader } from "./sticks-landing.client";
import { tourScreen, type Downloads, type TourScreen } from "./sticks-sources";
import { loadDownloads, loadTourScreens } from "./sticks-sources.server";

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

/** Our own /download/<platform> route (app/download), never the GitHub URL. */
function downloadHref(downloads: Downloads, platform: "android" | "windows"): string | null {
  if (downloads[platform]) return `/download/${platform}`;
  // GitHub could not be asked: the route still answers (it re-reads the
  // release and falls back to the releases page itself).
  return downloads.state === "unknown" ? `/download/${platform}` : null;
}

function DownloadRow({ downloads, onInk = false }: { downloads: Downloads; onInk?: boolean }) {
  const soon = downloads.state === "none";
  const platforms = [
    { key: "android", label: STICKS_DOWNLOAD.android, icon: <RiAndroidFill />, href: downloadHref(downloads, "android"), cls: "btn btn-go" },
    { key: "windows", label: STICKS_DOWNLOAD.windows, icon: <RiWindowsFill />, href: downloadHref(downloads, "windows"), cls: onInk ? "btn btn-line on-ink" : "btn btn-line" },
  ];
  return (
    <div className="dl">
      <div className="cta-row">
        {platforms.map((p) =>
          p.href ? (
            <a key={p.key} className={p.cls} href={p.href} rel="noopener" data-download={p.key}>
              <I>{p.icon}</I>
              {tx(p.label)}
            </a>
          ) : (
            <span key={p.key} className={`${p.cls} is-soon`} aria-disabled="true" data-download={p.key}>
              <I>{p.icon}</I>
              {tx(p.label)}
              <small>{tx(STICKS_DOWNLOAD.soon)}</small>
            </span>
          ),
        )}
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
  tone: "paper" | "red" | "green" | "yellow" | "ink";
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
  const [downloads, tour] = await Promise.all([loadDownloads(), loadTourScreens()]);
  const screen = (step: string) => tourScreen(step, tour);
  // A step the app's tour no longer captures (its listing is known and does
  // not name it) is left out of the gallery, rather than drawn as a broken
  // picture.
  const listed = (step: string) => Object.keys(tour.light).length === 0 || step in tour.light;
  const ad = STICKS_ASK_AD.card;

  return (
    <div className={`stx ${fontClassName}`}>
      <SticksHeader
        android={downloads.android ? "/download/android" : null}
        windows={downloads.windows ? "/download/windows" : null}
      />

      <main id="top">
        {/* HERO: the big line, the downloads and the splash coffee scene. */}
        <section className="frame t-paper hero" aria-labelledby="hero-h">
          <div className="wrap split">
            <div className="hero-copy">
              <h1 id="hero-h">{tx(STICKS_HERO.title)}</h1>
              <p className="lede">{tx(STICKS_HERO.lede)}</p>
              <DownloadRow downloads={downloads} />
              <p className="fine">{tx(STICKS_DOWNLOAD.platforms)}</p>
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
            <div className="match rise" aria-label={ad.label}>
              <span className="kind">{tx(ad.kind)}</span>
              <b>{tx(ad.title)}</b>
              <span className="meta">
                {tx(ad.meta[0])}
                <span aria-hidden="true"> · </span>
                {tx(ad.meta[1])}
              </span>
              <span className="match-btns" aria-hidden="true">
                <span className="m-no">{tx(ad.decline)}</span>
                <span className="m-yes">{tx(ad.accept)}</span>
              </span>
            </div>
          </div>
        </Frame>

        {/* HIRE FOR THE JOB */}
        <Frame id="does" tone="yellow" labelledBy="meet-h">
          <Words id="meet-h" title={STICKS_MEET.title} body={STICKS_MEET.body} />
          <ul className="roles">
            {STICKS_MEET.roles.map((r) => (
              <li className="role rise" key={r.role}>
                <StickFigure look={LOOKS[r.look]} id={`st-${r.look}`} className="fig" />
                <h3>{tx(r.role)}</h3>
                <p>{tx(r.duty)}</p>
              </li>
            ))}
          </ul>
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
          <div className="gal" tabIndex={0} role="region" aria-label={STICKS_GALLERY.label}>
            {STICKS_GALLERY.screens.filter((s) => listed(s.step)).map((s) => (
              <figure key={s.step}>
                <Phone shot={screen(s.step)} alt={`${s.title}: ${s.body}`} eager />
                <figcaption>
                  <b>{tx(s.title)}</b>
                  <span>{tx(s.body)}</span>
                </figcaption>
              </figure>
            ))}
          </div>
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

        {/* THE END CARD */}
        <section id="get" className="frame t-ink end" aria-labelledby="end-h">
          <div className="wrap">
            <SticksEndCard>
              <DownloadRow downloads={downloads} onInk />
            </SticksEndCard>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <span>{tx(STICKS_FOOTER.copyright)}</span>
          <b>{tx(STICKS_FOOTER.site)}</b>
        </div>
      </footer>
    </div>
  );
}
