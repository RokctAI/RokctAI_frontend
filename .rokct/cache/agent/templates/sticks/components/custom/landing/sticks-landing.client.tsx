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

"use client";

// The Sticks landing's client islands (agent_sdk 1.25.0): the header (its
// rule once the page scrolls, the light/dark switch through the shell's
// next-themes provider), the live feed (a new line every few seconds) and
// the ask you can answer. Every word is sticks-landing-config.ts's.
//
// Motion respects prefers-reduced-motion: the feed stands still on the
// lines it starts with, and the CSS drops every animation and transition.
// The header logo links to "/". No Log in or Sign up: Sticks has nothing
// to sign in to on the web, and this shell composes no auth_sdk.

import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  RiAndroidFill,
  RiArrowDownSLine,
  RiArrowLeftRightLine,
  RiChromeFill,
  RiArrowRightLine,
  RiCheckboxCircleFill,
  RiCloseLine,
  RiContrast2Line,
  RiEdit2Fill,
  RiEditLine,
  RiFilePdf2Line,
  RiForbid2Fill,
  RiLockLine,
  RiMailLine,
  RiQuestionLine,
  RiSendPlaneFill,
  RiTimeLine,
  RiUser3Fill,
} from "@remixicon/react";

import { StickHead } from "./sticks-art";
import {
  FEED_START_MINUTES,
  STICKS_ASK,
  STICKS_END,
  STICKS_FEED,
  STICKS_HEADER,
  STICKS_NAV,
  STICKS_SITE_NAME,
  feedTime,
} from "./sticks-landing-config";

import { LanguageToggle } from "@/components/custom/language-toggle";

import { tx } from "@/app/lib/i18n/phrases";
/**
 * Get the app downloads for the visitor's device (Ray, 2026-12-07): an Android
 * phone gets the APK, a Windows PC the installer, anything else (or no file
 * in the release) scrolls to the download section.
 */
export function deviceDownload(
  userAgent: string,
  links: { android: string | null; windows: string | null },
): string | null {
  if (/android/i.test(userAgent)) return links.android;
  if (/windows/i.test(userAgent) && !/windows phone/i.test(userAgent)) return links.windows;
  return null;
}

export type AppLinks = { android: string | null; windows: string | null; chrome: string | null };

// The platforms' own marks in one colour, ink or white (Ray, 2026-12-08:
// "logos in one color. black or white"): the Android robot, today's flat
// four-pane Windows mark, and the Chrome wheel.
function AndroidLogo() {
  return <RiAndroidFill />;
}
function WindowsLogo() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">
      <path fill="currentColor" d="M2 2h9.5v9.5H2zM12.5 2H22v9.5h-9.5zM2 12.5h9.5V22H2zM12.5 12.5H22V22h-9.5z" />
    </svg>
  );
}
function ChromeLogo() {
  return <RiChromeFill />;
}

export const APP_ICONS = { android: AndroidLogo, windows: WindowsLogo, chrome: ChromeLogo } as const;

/** The Get the app menu: Android, Windows and Teach a Stick, each through /download/<platform>. */
function GetAppMenu({ links }: { links: AppLinks }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div className="getapp" ref={box}>
      <button type="button" className="btn btn-ink btn-sm" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)}>
        {tx(STICKS_HEADER.getApp)}
        <i aria-hidden="true" className="caret">
          <RiArrowDownSLine />
        </i>
      </button>
      {open && (
        <div className="getapp-menu">
          {STICKS_HEADER.menu.map((m) => {
            const key = m.key as keyof AppLinks;
            const Icon = APP_ICONS[key];
            const href = links[key];
            const body = (
              <>
                <span className={`getapp-ic ic-${key}`} aria-hidden="true">
                  <Icon />
                </span>
                <span className="getapp-txt">
                  <b>{tx(m.title)}</b>
                  <small>{tx(m.sub)}</small>
                </span>
              </>
            );
            return href ? (
              <a key={key} className="getapp-item" href={href} rel="noopener" data-download={key}>
                {body}
              </a>
            ) : (
              <span key={key} className="getapp-item is-soon" aria-disabled="true" title={STICKS_HEADER.soon} data-download={key}>
                {body}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function SticksHeader({ links }: { links: AppLinks }) {
  const [scrolled, setScrolled] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={scrolled ? "top scrolled" : "top"}>
      <div className="wrap bar">
        <a className="brand" href="/" aria-label={STICKS_HEADER.home}>
          {tx(STICKS_SITE_NAME)}
        </a>
        <nav className="nav-links" aria-label={STICKS_HEADER.sections}>
          {STICKS_NAV.map((item) => (
            <a key={item.href} href={item.href}>
              {tx(item.label)}
            </a>
          ))}
        </nav>
        <div className="bar-end">
          <button
            type="button"
            className="icon-btn"
            aria-label={STICKS_HEADER.theme}
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          >
            <i aria-hidden="true">
              <RiContrast2Line />
            </i>
          </button>
          <LanguageToggle className="lang" />
          <GetAppMenu links={links} />
        </div>
      </div>
    </header>
  );
}

/** The footer's round app links, one per platform that has a file. */
export function FooterApps({ links }: { links: AppLinks }) {
  return (
    <nav className="foot-apps" aria-label={STICKS_HEADER.footerGet}>
      {STICKS_HEADER.menu.map((m) => {
        const key = m.key as keyof AppLinks;
        const Icon = APP_ICONS[key];
        const href = links[key];
        return href ? (
          <a key={key} className="foot-app" href={href} rel="noopener" aria-label={m.title} data-download={key}>
            <Icon />
          </a>
        ) : null;
      })}
    </nav>
  );
}

const PILL_ICONS = { ask: RiQuestionLine, msg: RiMailLine, hand: RiArrowLeftRightLine } as const;
const FIRST_LINES = 6;
const MAX_LINES = 7;

interface FeedLine {
  key: number;
  event: number;
  minutes: number;
}

function firstLines(): FeedLine[] {
  return Array.from({ length: FIRST_LINES }, (_, j) => ({
    key: j,
    event: j,
    minutes: FEED_START_MINUTES + j * 4,
  })).reverse();
}

export function SticksFeed() {
  const [lines, setLines] = useState<FeedLine[]>(firstLines);
  const next = useRef({ key: FIRST_LINES, event: FIRST_LINES, minutes: FEED_START_MINUTES + 23 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      const n = next.current;
      const line = { key: n.key, event: n.event % STICKS_FEED.events.length, minutes: n.minutes };
      next.current = { key: n.key + 1, event: n.event + 1, minutes: n.minutes + 2 + (n.event % 3) };
      setLines((current) => [line, ...current].slice(0, MAX_LINES));
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <ul className="feed" aria-live="off">
      {lines.map((line) => {
        const e = STICKS_FEED.events[line.event];
        const Pill = e.pill ? PILL_ICONS[e.pill] : null;
        return (
          <li key={line.key}>
            <StickHead stick={e.stick} size={40} />
            <div>
              <div className="who">
                {tx(e.name)}
                <span>{tx(e.role)}</span>
              </div>
              <div className="what">{tx(e.what)}</div>
              {e.pill && Pill && (
                <span className={`pill ${e.pill}`}>
                  <i aria-hidden="true">
                    <Pill />
                  </i>
                  {tx(STICKS_FEED.pills[e.pill])}
                </span>
              )}
            </div>
            <time>{feedTime(line.minutes)}</time>
          </li>
        );
      })}
    </ul>
  );
}

type Answer = "ok" | "ed" | "no";

const OUTCOME_ICONS = { ok: RiCheckboxCircleFill, ed: RiEdit2Fill, no: RiForbid2Fill } as const;

export function SticksAsk() {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const card = STICKS_ASK.card;
  const Outcome = answer ? OUTCOME_ICONS[answer] : null;
  return (
    <div className="askcard">
      <span className="try">{tx(card.tryIt)}</span>
      <div className="ask-head">
        <div>
          <span className="chip">
            <i aria-hidden="true">
              <RiMailLine />
            </i>
            {tx(card.chip)}
          </span>
          <h3>{tx(card.title)}</h3>
          <div className="due">
            <i aria-hidden="true">
              <RiTimeLine />
            </i>
            {tx(card.due)}
          </div>
        </div>
        <StickHead stick="tumi" size={72} />
      </div>
      <div className="chain" aria-label={card.chainLabel}>
        {card.chain.map((c) => (
          <span className="n-wrap" key={c.name}>
            <span className="n">
              <StickHead stick={c.stick} size={38} />
              {tx(c.name)}
              <small>{tx(c.did)}</small>
            </span>
            <i className="to" aria-hidden="true">
              <RiArrowRightLine />
            </i>
          </span>
        ))}
        <span className="n">
          <span className="you">
            <i aria-hidden="true">
              <RiUser3Fill />
            </i>
          </span>
          {tx(card.you.name)}
          <small>{tx(card.you.did)}</small>
        </span>
      </div>
      <p className="ask-why">{tx(card.why)}</p>
      <div className="mail">
        <div className="row">
          <span>{tx(card.to[0])}</span>
          <b>{tx(card.to[1])}</b>
        </div>
        <div className="row">
          <span>{tx(card.subject[0])}</span>
          <b>{tx(card.subject[1])}</b>
        </div>
        <div className="body">
          {tx(card.body)}
          <br />
          <span className="attach">
            <i aria-hidden="true">
              <RiFilePdf2Line />
            </i>
            {tx(card.attachment)}
          </span>
        </div>
      </div>
      <div className="guard">
        <i aria-hidden="true">
          <RiLockLine />
        </i>
        {tx(card.guard)}
      </div>
      {answer === null ? (
        <div className="ask-btns">
          <button type="button" className="yes" onClick={() => setAnswer("ok")}>
            <i aria-hidden="true">
              <RiSendPlaneFill />
            </i>
            {tx(card.send)}
          </button>
          <button type="button" onClick={() => setAnswer("ed")}>
            <i aria-hidden="true">
              <RiEditLine />
            </i>
            {tx(card.edit)}
          </button>
          <button type="button" onClick={() => setAnswer("no")}>
            <i aria-hidden="true">
              <RiCloseLine />
            </i>
            {tx(card.no)}
          </button>
        </div>
      ) : null}
      <div className={answer ? `outcome ${answer}` : "outcome"} role="status">
        {answer && Outcome ? (
          <>
            <i aria-hidden="true">
              <Outcome />
            </i>
            <span>{tx(card.outcomes[answer])}</span>
          </>
        ) : null}
      </div>
      {answer !== null && (
        <button type="button" className="reset" onClick={() => setAnswer(null)}>
          {tx(card.again)}
        </button>
      )}
    </div>
  );
}

// ---- The end card -------------------------------------------------------
// "Wait... what else can a Stick do?" (ad-style page, agent_sdk 1.35.0).
// When the card scrolls into view the question shows alone, then the
// stickers pop on one by one (1.6x down to 1x, a slight random tilt) into
// fixed spots, in a shuffled order with "And more..." last, then the plan
// line and the buttons fade in. It plays once. With reduced motion (or no
// IntersectionObserver) the finished card shows straight away. Nothing
// here is above the fold, so the first screen still holds still.

const STICKER_STEP_MS = 110;

/** A fixed shuffle (the same on server and client), "And more..." kept last. */
function shuffled(n: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  let seed = 7;
  for (let i = n - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = Math.floor((seed / 233280) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function SticksEndCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"wait" | "play" | "done">("wait");
  const all = STICKS_END.stickers.length + 1;
  const order = useMemo(() => shuffled(STICKS_END.stickers.length), []);
  const tilts = useMemo(() => Array.from({ length: all }, (_, i) => (((i * 37) % 11) - 5) * 1.1), [all]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setState("done");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          setState("play");
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const delay = (i: number) => 500 + i * STICKER_STEP_MS;
  const linesAt = delay(all) + 250;

  return (
    <div ref={ref} className={`endcard is-${state}`}>
      <div className="end-stage">
        <h2 id="end-h">
          {STICKS_END.title.map((line, i) => (
            <span key={line}>
              {i > 0 && <br />}
              {tx(line)}
            </span>
          ))}
        </h2>
        <ul className="stickers" aria-label={STICKS_END.label}>
          {STICKS_END.stickers.map((s, i) => (
            <li
              key={s.text}
              className={`sticker k-${s.tone}`}
              style={{ ["--tilt" as string]: `${tilts[i]}deg`, ["--at" as string]: `${delay(order.indexOf(i))}ms` }}
            >
              {tx(s.text)}
            </li>
          ))}
          <li
            className="sticker k-more"
            style={{ ["--tilt" as string]: `${tilts[all - 1]}deg`, ["--at" as string]: `${delay(all - 1)}ms` }}
          >
            {tx(STICKS_END.more)}
          </li>
        </ul>
      </div>
      <div className="end-after" style={{ ["--at" as string]: `${linesAt}ms` }}>
        <p>{tx(STICKS_END.plan)}</p>
        {children}
      </div>
    </div>
  );
}
