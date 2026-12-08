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

// The splash coffee scene, ported line by line from the app's
// login_hero.dart (Ray, 2026-12-08: "no realising push like in dart"). The
// same timeline drives the same figures: the pusher walks in with real
// steps, shoves the coffee Stick off the right edge, the cup flies from its
// hand and spills, and a newcomer walks in from the crowd to the spot. The
// app loops; the web page plays the first scene ONCE and rests where the
// newcomer shines in the spot and the pusher stands to its right (Ray: "i
// like the other stick standing there"). Reduced motion shows the resting
// frame at once. Timing: the app's slow opening, then 20 s per loop round.

import { useEffect, useState } from "react";
import { LOOKS, StickBody, type BodyMood, type StickLook, type StickPose } from "./sticks-art";

const DW = 430;
const GROUND = 260;
const FIG = 118;
const SPOT = 156;
const STRIDE = 70;
/** Where the web scene stops, as a point of the app's loop round. */
export const SPLASH_END = 0.42;
const INTRO_END = 0.11;
const INTRO_MS = 3000; // the app's slow start, a little quicker for the web
const ROUND_MS = 20000;

// Flutter's curves, as cubic beziers.
function bezier(x1: number, y1: number, x2: number, y2: number) {
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0,
      hi = 1,
      u = x;
    for (let i = 0; i < 30; i++) {
      u = (lo + hi) / 2;
      const bx = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
      if (bx < x) lo = u;
      else hi = u;
    }
    return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
  };
}
const easeInOut = bezier(0.42, 0, 0.58, 1);
const easeIn = bezier(0.42, 0, 1, 1);
const easeOut = bezier(0, 0, 0.58, 1);
const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ph = (x: number) => (x / STRIDE) * 2 * Math.PI;

const DEFENDER: StickLook = LOOKS.castA; // holds the coffee
const PUSHER: StickLook = LOOKS.castB;
const NEWCOMER: StickLook = LOOKS.castC;
const noProp = (l: StickLook): StickLook => ({ ...l, prop: "none" });

type Fig = {
  x: number;
  look: StickLook;
  mood: BodyMood;
  angle: number;
  pose?: StickPose;
  turned?: boolean;
  walk?: number;
  facing?: -1 | 0 | 1;
  hunch?: number;
  id: string;
};

/** The whole frame at point `t` of the app's loop round (login_hero.dart). */
function frame(t: number) {
  const p1 = seg(t, 0.11, 0.3);
  const pX0 = -70 + easeInOut(seg(t, 0, 0.09)) * (SPOT - 52 + 70);
  const outX = SPOT - 52 + easeIn(p1) * (DW - 150 - SPOT + 52);
  const defX = outX + 66 + 260 * easeIn(seg(t, 0.26, 0.33));

  let pusherX = pX0;
  let pusherWalk: number | undefined;
  let pusherPose: StickPose = "stand";
  let pusherAngle = 0;
  let pusherFacing: -1 | 0 | 1 = 1;
  let pusherMood: BodyMood = "focus";
  if (t < 0.09) {
    pusherWalk = ph(pX0);
  } else if (t < 0.11) {
    pusherX = pX0;
  } else if (t < 0.3) {
    pusherX = outX;
    pusherWalk = ph(outX);
    pusherPose = "push";
    pusherAngle = 0.12;
  } else {
    pusherX = outX;
    pusherFacing = t < 0.36 ? 0 : t < 0.4 ? 1 : 0;
    pusherMood = "glad";
  }

  const nIn = -70 + easeInOut(seg(t, 0.24, 0.4)) * (SPOT + 70);
  const figs: Fig[] = [];
  if (t < 0.34)
    figs.push({
      x: defX,
      look: t < 0.11 ? DEFENDER : noProp(DEFENDER),
      mood: t < 0.11 ? "glad" : "surprised",
      angle: -0.06 * p1,
      pose: t < 0.11 ? "stand" : "pushed",
      walk: t >= 0.11 ? -ph(defX) : undefined,
      facing: t < 0.07 ? 0 : 1,
      id: "sx-def",
    });
  if (t >= 0.24)
    figs.push({
      x: nIn,
      look: NEWCOMER,
      mood: t < 0.4 ? "focus" : "glad",
      angle: 0,
      walk: t < 0.4 ? ph(nIn) : undefined,
      facing: t < 0.4 ? 1 : 0,
      id: "sx-new",
    });
  figs.push({
    x: pusherX,
    look: PUSHER,
    mood: pusherMood,
    angle: pusherAngle,
    pose: pusherPose,
    walk: pusherWalk,
    facing: pusherFacing,
    id: "sx-push",
  });

  // The waiting crowd: the middle one walks in from the left and waits.
  const walker = -30 + 108 * easeInOut(seg(t, 0, 0.14));
  const crowd = ([[30, 0.78], [walker, 0.84], [122, 0.9]] as const).map(([x, s], i) => {
    const walking = i === 1 && t < 0.14;
    return { x, s, sway: walking ? 0 : 0.035 * Math.sin(t * 2 * Math.PI * 6 + i * 2.1), walk: walking ? (x / 30) * Math.PI : undefined };
  });

  return { figs, crowd, cup: seg(t, 0.11, 0.18), drip: seg(t, 0.18, SPLASH_END) };
}

const deg = (r: number) => ((r * 180) / Math.PI).toFixed(2);
// The app paints the 200 x 280 drawing stretched into a 118 x 185 box.
const SX = FIG / 200;
const SY = 185 / 280;

function Figure({ f }: { f: Fig }) {
  // Dart places a 118-wide box at x; the drawing's centre (100) sits mid-box.
  const cx = f.x + FIG / 2;
  return (
    <g transform={`rotate(${deg(f.angle)} ${cx.toFixed(1)} ${GROUND})`}>
      <g transform={`translate(${f.x.toFixed(1)} ${(GROUND - 267 * SY).toFixed(1)}) scale(${SX.toFixed(4)} ${SY.toFixed(4)})`}>
        <g transform={f.turned ? "translate(200 0) scale(-1 1)" : undefined} className="sx-fig">
          <StickBody look={f.look} mood={f.mood} pose={f.pose} walk={f.walk} facing={f.facing} hunch={f.hunch} id={f.id} />
        </g>
      </g>
    </g>
  );
}

function Crowd({ x, s, sway, walk }: { x: number; s: number; sway: number; walk?: number }) {
  const sw = walk == null ? 0 : 0.35 * Math.sin(walk);
  return (
    <g transform={`rotate(${deg(sway)} ${x} ${GROUND}) translate(${x} ${GROUND}) scale(${s})`} fill="var(--stx-paper)" stroke="var(--stx-crowd)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 0 L-1 38" transform={`translate(-7 -38) rotate(${deg(sw)})`} fill="none" />
      <path d="M0 0 L1 38" transform={`translate(7 -38) rotate(${deg(-sw)})`} fill="none" />
      <path d="M-10 -86 L-22 -56 M10 -86 L22 -56" fill="none" />
      <path d="M-9 -92 L9 -92 L20 -36 L-20 -36 Z" />
      <circle cx="0" cy="-122" r="30" />
    </g>
  );
}

function Cup({ u, drip }: { u: number; drip: number }) {
  if (u <= 0) return null;
  const x0 = 187,
    y0 = 190,
    x1 = 254;
  const x = x0 + (x1 - x0) * u;
  const y = y0 - 40 * Math.sin(u * Math.PI) + (GROUND - 5 - y0) * u;
  return (
    <>
      {u >= 1 && (
        <g fill="#6B4226">
          <ellipse cx={x1 + 12} cy={GROUND - 1} rx="14" ry="2" />
          {([[4, 170, 4], [14, 110, 5], [24, 60, 3]] as const).map(([dx, len, w]) => {
            const l = 8 + len * easeOut(drip);
            return (
              <g key={dx}>
                <rect x={x1 + dx - w / 2} y={GROUND} width={w} height={l} rx={w / 2} />
                <circle cx={x1 + dx} cy={GROUND + l} r={w * 0.9} />
              </g>
            );
          })}
        </g>
      )}
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(u * 90).toFixed(1)}) scale(.6)`}>
        <path d="M-8 -10 L8 -10 L6 10 L-6 10 Z" fill="#F2EDE4" />
        <rect x="-7.5" y="-3" width="15" height="6" fill="#B5764A" />
        <path d="M-8 -10 L8 -10 L6 10 L-6 10 Z" fill="none" stroke="var(--stx-scene-ink)" strokeWidth="2.5" strokeLinejoin="round" />
      </g>
    </>
  );
}

/** Point of the round at `ms` after the scene starts playing. */
function at(ms: number): number {
  if (ms < INTRO_MS) return INTRO_END * (ms / INTRO_MS);
  return Math.min(SPLASH_END, INTRO_END + (ms - INTRO_MS) / ROUND_MS);
}

export function SplashScene({ label }: { label: string }) {
  // The server renders the opening frame; the browser plays it once.
  const [t, setT] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(SPLASH_END);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const v = at(now - start);
      setT(v);
      if (v < SPLASH_END) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const f = frame(t);
  return (
    <svg viewBox="0 0 430 320" className="splash" role="img" aria-label={label}>
      <g fill="none" stroke="var(--stx-city)" strokeWidth="1.4">
        <path d="M0 260V170h40v-40h30v40h26V80h44v180M150 260V140h26v-30h24v30h26v120M236 260V56h36V20h12v36h16v204M312 260V120h38V90h30v30h24v40h26" />
        <path d="M106 100h24M106 120h24M106 140h24M106 160h24M244 80h48M244 100h48M244 120h48M244 140h48M244 160h48M320 140h24M360 140h36M320 160h24M360 160h36" />
      </g>
      <g fill="none" stroke="var(--stx-sky)" strokeWidth="1.6" strokeLinecap="round">
        <circle cx="44" cy="40" r="13" />
        <path d="M63 40h6M57.4 53.4l4.3 4.3M44 59v6M30.6 53.4l-4.3 4.3M25 40h-6M30.6 26.6l-4.3-4.3M44 21v-6M57.4 26.6l4.3-4.3" />
      </g>
      {f.crowd.map((c, i) => (
        <Crowd key={i} {...c} />
      ))}
      <rect x="0" y="260" width="430" height="14" fill="var(--stx-ledge)" />
      <line x1="0" y1="260" x2="430" y2="260" stroke="var(--stx-scene-ink)" strokeWidth="2.4" />
      {f.figs.map((g) => (
        <Figure key={g.id} f={g} />
      ))}
      <Cup u={f.cup} drip={f.drip} />
    </svg>
  );
}
