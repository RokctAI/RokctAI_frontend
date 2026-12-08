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

// The Sticks drawings (agent_sdk 1.25.0; whole Sticks and the splash scene
// since 1.35.0): the logo mark, the ball-head portraits in the feed and the
// ask, the whole Stick figures of the ad-style page (ported from the app's
// stick_figure.dart, same 200 x 270 drawing) and the splash coffee scene in
// the hero (login_hero.dart). Server-safe and directive-free.
//
// The portraits are the concept's: a white ball head with an ink outline,
// ink eyes and mouth, a soft grey shine, and each Stick's hair - ink for
// most, Tumi's green cap - the same in both themes, as the concept keeps
// them. Heads only and no props, so a role is never told by an object.


import type { StickKey } from "./sticks-landing-config";

const INK = "#1B1916";
const FACE = "#FFFFFF";
const SHINE = "#BDB8B0";

/** The Sticks mark: a ball head with a smile, the one who looks up. */
export function SticksMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <circle cx="20" cy="20" r="17.5" fill={FACE} stroke="currentColor" strokeWidth="3" />
      <circle cx="14.5" cy="17" r="2.4" fill={INK} />
      <circle cx="25.5" cy="17" r="2.4" fill={INK} />
      <path d="M14.5 24.5q5.5 4 11 0" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

type FrontHair = "cap" | "flat" | "bun" | "long" | "puffs";

/** Each Stick's hair and its colour, as the concept draws them. */
export const STICK_HAIR: Record<StickKey, { style: FrontHair; colour: string }> = {
  thandi: { style: "bun", colour: "#1E1A17" },
  tumi: { style: "cap", colour: "#4E8F3A" },
  kabelo: { style: "flat", colour: "#1E1A17" },
  naledi: { style: "long", colour: "#1E1A17" },
  lindiwe: { style: "puffs", colour: "#1E1A17" },
  sipho: { style: "cap", colour: "#1E1A17" },
};

function frontHair(style: FrontHair) {
  switch (style) {
    case "flat":
      return (
        <>
          <path d="M9 20a15 15 0 0 1 30 0l0 1q-15-4-30 0z" />
          <rect x="14" y="7" width="20" height="5" rx="2" />
        </>
      );
    case "bun":
      return (
        <>
          <circle cx="24" cy="6" r="4.5" />
          <path d="M8 23a16 16 0 0 1 32 0q-6-8-16-8t-16 8z" />
        </>
      );
    case "long":
      return <path d="M6 34V22a18 18 0 0 1 36 0v12h-4V24q-14-8-28 0v10z" />;
    case "puffs":
      return (
        <>
          <circle cx="10" cy="9" r="5" />
          <circle cx="38" cy="9" r="5" />
          <path d="M8 22a16 16 0 0 1 32 0q-16-6-32 0z" />
        </>
      );
    default:
      return <path d="M8 22a16 16 0 0 1 32 0q-16-7-32 0z" />;
  }
}

export type Mood = "calm" | "happy" | "sleep";

/** A ball-head portrait: face, hair, eyes and mouth. No body, no props. */
export function StickHead({ stick, size, mood = "calm" }: { stick: StickKey; size: number; mood?: Mood }) {
  const hair = STICK_HAIR[stick];
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className="head" aria-hidden="true" focusable="false">
      <circle cx="24" cy="25" r="16" fill={FACE} stroke={INK} strokeWidth="2.6" />
      <g fill={hair.colour}>{frontHair(hair.style)}</g>
      <circle cx="24" cy="25" r="16" fill="none" stroke={INK} strokeWidth="2.6" />
      {mood === "sleep" ? (
        <>
          <path d="M16 23q3 2 6 0M26 23q3 2 6 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22 31h4" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="19" cy="24" r="2" fill={INK} />
          <circle cx="29" cy="24" r="2" fill={INK} />
          {mood === "happy" ? (
            <path d="M19 30q5 4 10 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="M21 31h6" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          )}
        </>
      )}
      <path d="M34 31a11 11 0 0 1-4 4" fill="none" stroke={SHINE} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// ---- Whole Sticks ------------------------------------------------------
// A port of the app's StickFigure (agent/dart/.../stick_figure.dart): the
// same 200 x 270 drawing, feet on y 262, head centred on (100, 80). Only
// what the web page draws is ported: standing with a prop, the push and the
// pushed poses, the side-on head, and the moods the page uses.

const BODY_INK = "#141414";
const SHADE_LINE = "#9A9A9A";
const GEAR = "#2C2C2C";
const TROUSERS = ["#3B3F47", "#2E3A55", "#B59E74"] as const;

export type StickProp = "none" | "folder" | "phone" | "laptop" | "notebook" | "clipboard" | "coffee" | "headset";
export type BodyMood = "neutral" | "happy" | "worried" | "focus" | "glad" | "surprised";
export type StickPose = "stand" | "push" | "pushed";

export interface StickLook {
  clothes: string;
  shade: string;
  hair: string;
  dress: boolean;
  glasses?: boolean;
  /** The app's hair styles 0..7 (1 ponytail, 2 long, 3 bun, 7 puffs). */
  hairStyle: number;
  /** Trousers colour index, for a Stick without a dress. */
  trousers?: 0 | 1 | 2;
  prop: StickProp;
}

const HAIR = "#1E1A17";

/** The looks the page draws: hero, pain, the six roles and the splash cast. */
export const LOOKS = {
  tenders: { clothes: "#D9647E", shade: "#B44A63", hair: HAIR, dress: true, hairStyle: 2, prop: "folder" },
  owner: { clothes: "#4C72B0", shade: "#3A5B93", hair: HAIR, dress: false, glasses: true, hairStyle: 0, trousers: 0, prop: "laptop" },
  secretary: { clothes: "#D9A62B", shade: "#B3871C", hair: HAIR, dress: true, hairStyle: 7, prop: "phone" },
  tendersOfficer: { clothes: "#4C72B0", shade: "#3A5B93", hair: HAIR, dress: false, glasses: true, hairStyle: 4, trousers: 0, prop: "folder" },
  accounts: { clothes: "#D9647E", shade: "#B44A63", hair: HAIR, dress: true, hairStyle: 1, prop: "notebook" },
  sales: { clothes: "#9B3B49", shade: "#7C2D39", hair: HAIR, dress: false, hairStyle: 5, trousers: 2, prop: "headset" },
  marketing: { clothes: "#E8704F", shade: "#C25636", hair: HAIR, dress: true, hairStyle: 7, prop: "laptop" },
  operations: { clothes: "#8A8F3A", shade: "#6D712B", hair: HAIR, dress: false, hairStyle: 6, trousers: 1, prop: "clipboard" },
  castA: { clothes: "#2F9C95", shade: "#237A74", hair: HAIR, dress: true, hairStyle: 3, prop: "coffee" },
  castB: { clothes: "#8A5CC0", shade: "#7047A3", hair: HAIR, dress: false, hairStyle: 0, trousers: 1, prop: "none" },
  castC: { clothes: "#5AA05A", shade: "#438544", hair: HAIR, dress: true, hairStyle: 2, prop: "none" },
} satisfies Record<string, StickLook>;

function Line({ d, w = 4, c = BODY_INK }: { d: string; w?: number; c?: string }) {
  return <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}

function Shape({ d, fill, w = 4 }: { d: string; fill: string; w?: number }) {
  return <path d={d} fill={fill} stroke={BODY_INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />;
}

function Dot({ x, y, r = 4.5 }: { x: number; y: number; r?: number }) {
  return <circle cx={x} cy={y} r={r} fill={BODY_INK} />;
}

/** The app's two-tone fill: the colour, then its shade on the last 30%. */
function Split({ id, a, b }: { id: string; a: string; b: string }) {
  return (
    <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor={a} />
      <stop offset=".7" stopColor={a} />
      <stop offset=".7" stopColor={b} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  );
}

function Legs({ look }: { look: StickLook }) {
  const [l, r] = look.dress ? ["M90 204 L86 262", "M110 204 L114 262"] : ["M87 226 L86 262", "M113 226 L114 262"];
  return (
    <>
      <Line d={l} />
      <path d="M86 262 L74 263 Q70 266 76 267 L88 266 Z" fill={BODY_INK} stroke={BODY_INK} strokeWidth={3} strokeLinejoin="round" />
      <Line d={r} />
      <path d="M114 262 L126 263 Q130 266 124 267 L112 266 Z" fill={BODY_INK} stroke={BODY_INK} strokeWidth={3} strokeLinejoin="round" />
    </>
  );
}

function Torso({ look, id }: { look: StickLook; id: string }) {
  const t = TROUSERS[look.trousers ?? 0];
  const tShade = ["#2C2F35", "#222B40", "#97825B"][look.trousers ?? 0];
  return (
    <>
      <defs>
        <Split id={`${id}-c`} a={look.clothes} b={look.shade} />
        <Split id={`${id}-t`} a={t} b={tShade} />
      </defs>
      {!look.dress && (
        <Shape d="M71 170 L129 170 L131 178 L125 228 L105 229 L100 198 L95 229 L75 228 L69 178 Z" fill={`url(#${id}-t)`} />
      )}
      <Shape
        d={
          look.dress
            ? "M78 126 L122 126 Q126 126 126 132 L128 168 L144 226 Q100 234 56 226 L72 168 L74 132 Q74 126 78 126 Z"
            : "M78 126 L122 126 Q126 126 126 132 L129 174 Q100 177 71 174 L74 132 Q74 126 78 126 Z"
        }
        fill={`url(#${id}-c)`}
        w={4.5}
      />
      {look.dress ? (
        <Line d="M76 166 Q100 172 124 166" w={3} />
      ) : (
        <Shape d="M94 171 L106 171 L106 180 L94 180 Z" fill="#C9A44C" w={2.5} />
      )}
    </>
  );
}

function Prop({ prop, label }: { prop: StickProp; label?: string }) {
  switch (prop) {
    case "folder":
      return (
        <>
          <Shape d="M58 150 L126 146 L130 190 L62 194 Z" fill="#E3C27A" />
          <g transform="rotate(-6 94 170)">
            <rect x="74" y="162" width="40" height="15" fill="none" stroke="#B33B2E" strokeWidth="2.5" />
            <text x="94" y="172.5" textAnchor="middle" fontSize="8" fontWeight="900" fill="#B33B2E" fontFamily="var(--font-stx-display), sans-serif">
              {label ?? "TENDER"}
            </text>
          </g>
        </>
      );
    case "phone":
      return (
        <g transform="rotate(12 148 90)">
          <rect x="142" y="78" width="13" height="24" rx="3" fill="#2A2A2A" stroke={BODY_INK} strokeWidth="2.5" />
        </g>
      );
    case "laptop":
      return (
        <>
          <Shape d="M58 152 L130 152 L130 192 L58 192 Z" fill="#9AA0A8" />
          <circle cx="94" cy="172" r="4" fill="#E6E8EB" />
        </>
      );
    case "notebook":
      return (
        <>
          <Shape d="M46 152 L72 152 L72 188 L46 188 Z" fill="#FFFAF1" w={3} />
          {[162, 169, 176].map((y) => (
            <line key={y} x1="52" y1={y} x2="67" y2={y} stroke={SHADE_LINE} strokeWidth="1.8" />
          ))}
          <line x1="50" y1="153" x2="50" y2="187" stroke="#D9647E" strokeWidth="2" />
        </>
      );
    case "clipboard":
      return (
        <>
          <Shape d="M46 152 L74 152 L74 188 L46 188 Z" fill="#C49A62" w={3} />
          <rect x="50" y="158" width="20" height="26" fill="#FFFAF1" stroke={BODY_INK} strokeWidth="1.5" />
          {[164, 170, 176].map((y) => (
            <line key={y} x1="53" y1={y} x2={y === 176 ? 62 : 67} y2={y} stroke={SHADE_LINE} strokeWidth="1.8" />
          ))}
        </>
      );
    case "coffee":
      return (
        <>
          <Shape d="M140 150 L156 150 L154 170 L142 170 Z" fill="#FBF7EF" w={3} />
          <Shape d="M139 150 L157 150 L156 145 L140 145 Z" fill="#6B4A33" w={3} />
          <rect x="141" y="156" width="14" height="7" fill="#C98F5A" />
        </>
      );
    default:
      return null;
  }
}

function Arms({ look, pose }: { look: StickLook; pose: StickPose }) {
  if (pose === "push") {
    return (
      <>
        <Line d="M76 134 Q120 150 176 140" />
        <Dot x={178} y={140} />
        <Line d="M124 134 Q156 136 182 128" />
        <Dot x={184} y={127} />
      </>
    );
  }
  if (pose === "pushed") {
    return (
      <>
        <Line d="M76 134 Q56 118 50 92" />
        <Dot x={49} y={89} />
        <Line d="M124 134 Q146 116 152 90" />
        <Dot x={153} y={87} />
      </>
    );
  }
  switch (look.prop) {
    case "folder":
    case "laptop":
      return (
        <>
          <Prop prop={look.prop} />
          <Line d="M76 134 Q62 156 64 170" />
        <Dot x={64} y={170} />
          <Line d="M124 134 Q138 156 128 168" />
        <Dot x={128} y={168} />
        </>
      );
    case "phone":
      return (
        <>
          <Line d="M76 134 Q62 160 68 186" />
        <Dot x={68} y={187} />
          <Line d="M124 134 Q152 128 148 102" />
        <Dot x={148} y={100} />
          <Prop prop="phone" />
        </>
      );
    case "notebook":
      return (
        <>
          <Prop prop="notebook" />
          <Line d="M76 134 Q64 158 66 170" />
        <Dot x={66} y={171} />
          <Line d="M124 134 Q130 168 128 196" />
        <Dot x={128} y={197} />
        </>
      );
    case "clipboard":
      return (
        <>
          <Prop prop="clipboard" />
          <Line d="M76 134 Q64 158 66 170" />
        <Dot x={66} y={171} />
          <Line d="M124 132 Q158 124 166 96" />
        <Dot x={167} y={93} />
          <Line d="M164 90 l-3 -7 M168 89 l0 -8 M172 91 l3 -7" w={3} />
        </>
      );
    case "coffee":
      return (
        <>
          <Line d="M76 134 Q66 168 72 196" />
        <Dot x={72} y={197} />
          <Line d="M124 134 Q134 160 142 160" />
        <Dot x={143} y={160} />
          <Prop prop="coffee" />
        </>
      );
    default:
      return (
        <>
          <Line d="M76 134 Q70 168 72 196" />
        <Dot x={72} y={197} />
          <Line d="M124 134 Q130 168 128 196" />
        <Dot x={128} y={197} />
        </>
      );
  }
}

const HAIR_FRONT: Record<number, string> = {
  0: "M52 82 Q50 32 100 30 Q146 30 150 74 Q134 52 108 50 Q84 58 64 60 Q56 68 52 82 Z",
  1: "M52 82 Q50 32 100 30 Q146 30 150 74 Q134 52 108 50 Q84 58 64 60 Q56 68 52 82 Z",
  2: "M52 80 Q50 32 100 30 Q150 32 148 80 Q130 54 100 54 Q72 54 52 80 Z",
  3: "M52 82 Q50 32 100 30 Q146 30 150 74 Q134 52 108 50 Q84 58 64 60 Q56 68 52 82 Z",
  4: "M54 70 Q56 30 100 30 Q144 30 146 70 Q122 48 100 50 Q76 48 54 70 Z",
  5: "M54 68 Q54 26 100 26 Q146 26 146 68 L140 52 Q100 44 60 52 Z",
  6: "M52 72 Q54 30 104 30 Q146 32 148 72 Q128 46 92 54 Q66 60 52 72 Z",
  7: "M54 74 Q54 32 100 32 Q146 32 146 74 Q126 50 100 50 Q74 50 54 74 Z",
};

const FACES: Record<BodyMood, [string, string]> = {
  neutral: ["", "M95 104 L106 104"],
  happy: ["", "M92 101 Q100 108 108 101"],
  worried: ["M80 70 Q86 64 92 68 M108 68 Q114 64 120 70", "M92 106 Q100 99 108 106"],
  focus: ["M80 66 Q86 64 92 66 M108 66 Q114 64 120 66", "M94 103 Q100 106.5 106 103"],
  glad: ["M80 66 Q86 62 92 66 M108 66 Q114 62 120 66", "M90 99 Q100 112 110 99 Z"],
  surprised: ["M79 64 Q86 57 93 63 M107 63 Q114 57 121 64", "M96 104 Q100 97 104 104 Q100 111 96 104 Z"],
};

function Head({ look, mood, side, id }: { look: StickLook; mood: BodyMood; side: -1 | 0 | 1; id: string }) {
  if (side !== 0) {
    const d = side;
    const x = (v: number) => 100 + v * d;
    return (
      <>
        {look.hairStyle === 2 && (
          <Shape d={`M${x(-20)} 40 Q${x(-66)} 60 ${x(-58)} 150 L${x(-30)} 152 Q${x(-34)} 110 ${x(-10)} 90 Z`} fill={look.hair} />
        )}
        {look.hairStyle === 7 && <circle cx={x(-36)} cy={42} r={21} fill={look.hair} stroke={BODY_INK} strokeWidth={4} />}
        <clipPath id={`${id}-h`}>
          <circle cx="100" cy="80" r="50" />
        </clipPath>
        <circle cx="100" cy="80" r="50" fill="#FFFFFF" />
        <path
          clipPath={`url(#${id}-h)`}
          d={`M${x(-60)} 20 L${x(40)} 20 Q${x(30)} 50 ${x(4)} 58 Q${x(-4)} 90 ${x(-18)} 104 L${x(-40)} 140 L${x(-60)} 140 Z`}
          fill={look.hair}
        />
        <Dot x={x(28)} y={78} />
        <Line d={`M${x(22)} 104 L${x(36)} 102`} w={3.5} />
        <circle cx="100" cy="80" r="50" fill="none" stroke={BODY_INK} strokeWidth="5.5" />
        <Line d={d > 0 ? "M148 76 Q160 86 148 92" : "M52 76 Q40 86 52 92"} />
      </>
    );
  }
  const [brows, mouth] = FACES[mood];
  return (
    <>
      {look.hairStyle === 1 && <Shape d="M140 66 Q166 70 162 100 Q156 86 142 84" fill={look.hair} />}
      {look.hairStyle === 2 && (
        <Shape d="M48 70 Q42 130 56 152 L70 150 Q64 120 66 80 Z M152 70 Q158 130 144 152 L130 150 Q136 120 134 80 Z" fill={look.hair} />
      )}
      {look.hairStyle === 3 && <Shape d="M86 32 Q100 14 114 32 Q100 40 86 32 Z" fill={look.hair} />}
      {look.hairStyle === 7 &&
        [64, 136].map((cx) => <circle key={cx} cx={cx} cy={42} r={21} fill={look.hair} stroke={BODY_INK} strokeWidth={4} />)}
      <circle cx="100" cy="80" r="50" fill="#FFFFFF" stroke={BODY_INK} strokeWidth="5.5" />
      <Line d="M122 116 Q142 104 144 82" w={3} c={SHADE_LINE} />
      <Shape d={HAIR_FRONT[look.hairStyle] ?? HAIR_FRONT[0]} fill={look.hair} />
      {look.prop === "headset" && (
        <>
          <Line d="M52 92 Q46 46 100 32 Q150 40 148 84" w={3.5} c={GEAR} />
          <rect x="45" y="82" width="11" height="18" rx="5" fill={GEAR} />
          <Line d="M52 100 Q60 114 78 108" w={3} c={GEAR} />
        </>
      )}
      {look.glasses && (
        <>
          <circle cx="87" cy="80" r="11" fill="none" stroke={BODY_INK} strokeWidth="3" />
          <circle cx="113" cy="80" r="11" fill="none" stroke={BODY_INK} strokeWidth="3" />
          <Line d="M98 79 Q100 76 102 79 M76 78 L54 72 M124 78 L146 72" w={3} />
        </>
      )}
      {mood === "glad" ? (
        <Line d="M81 81 Q87 74 93 81 M107 81 Q113 74 119 81" />
      ) : (
        <>
          <Dot x={87} y={80} r={mood === "surprised" ? 6.4 : 5.2} />
          <Dot x={113} y={80} r={mood === "surprised" ? 6.4 : 5.2} />
        </>
      )}
      {brows && <Line d={brows} w={3} />}
      {mood === "glad" || mood === "surprised" ? <Shape d={mouth} fill="#FFFFFF" w={3} /> : <Line d={mouth} w={3} />}
    </>
  );
}

/**
 * One whole Stick, as a group in the app's 200 x 270 drawing space. Use
 * `StickFigure` for a standalone picture, or place this group in a scene.
 */
export function StickBody({
  look,
  mood = "happy",
  pose = "stand",
  facing = 0,
  id,
}: {
  look: StickLook;
  mood?: BodyMood;
  pose?: StickPose;
  facing?: -1 | 0 | 1;
  id: string;
}) {
  const side = facing !== 0 ? facing : pose === "push" ? 1 : 0;
  return (
    <g>
      <Legs look={look} />
      <Torso look={look} id={id} />
      <Arms look={look} pose={pose} />
      <Head look={look} mood={mood} side={side} id={id} />
    </g>
  );
}

/** A standalone Stick picture: the whole figure, decorative. */
export function StickFigure({
  look,
  mood = "happy",
  id,
  className,
}: {
  look: StickLook;
  mood?: BodyMood;
  id: string;
  className?: string;
}) {
  return (
    <svg viewBox="36 14 148 260" className={className} aria-hidden="true" focusable="false">
      <ellipse cx="100" cy="267" rx="40" ry="6" fill="#000" opacity=".12" />
      <StickBody look={look} mood={mood} id={id} />
    </svg>
  );
}

// ---- The splash coffee scene -------------------------------------------
// The app's splash and login scene (login_hero.dart, Ray 2026-11-28; on the
// web page since Ray 2026-12-08): Sticks fight for the spot on flat ground
// in front of faint line-drawn buildings; the waiting crowd is outer lines
// only. In the app it loops; here it plays ONCE (about 1.8 s) and settles:
// the winner steps into the spot, the pusher shoves the coffee Stick out to
// the right, the coffee tips and drips down the page, and the drip stops
// with the stain left. Nobody holds the same prop. The resting frame is the
// SVG as written: the CSS (`.sx-*` in sticks-landing.css) only animates
// INTO it, so with reduced motion, or before the CSS loads, the settled
// frame shows. Same 430 x 320 band as the app, ground at y 260.

const SCALE = 185 / 270;

function place(x: number): string {
  return `translate(${(x - 100 * SCALE).toFixed(1)} ${(260 - 267 * SCALE).toFixed(1)}) scale(${SCALE.toFixed(4)})`;
}

function OutlineStick({ x, s }: { x: number; s: number }) {
  return (
    <g transform={`translate(${x} 260) scale(${s})`} className="sx-crowd" fill="var(--stx-paper)" stroke="var(--stx-crowd)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-7 -38 L-8 0 M7 -38 L8 0 M-10 -86 L-22 -56 M10 -86 L22 -56" fill="none" />
      <path d="M-9 -92 L9 -92 L20 -36 L-20 -36 Z" />
      <circle cx="0" cy="-122" r="30" />
    </g>
  );
}

export function SplashScene({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 430 320" className="splash" role="img" aria-label={label}>
      <g className="sx-city" fill="none" stroke="var(--stx-city)" strokeWidth="1.4">
        <path d="M0 260V170h40v-40h30v40h26V80h44v180M150 260V140h26v-30h24v30h26v120M236 260V56h36V20h12v36h16v204M312 260V120h38V90h30v30h24v40h26" />
        <path d="M106 100h24M106 120h24M106 140h24M106 160h24M244 80h48M244 100h48M244 120h48M244 140h48M244 160h48M320 140h24M360 140h36M320 160h24M360 160h36" />
      </g>
      <g className="sx-sun" fill="none" stroke="var(--stx-sky)" strokeWidth="1.6" strokeLinecap="round">
        <circle cx="44" cy="40" r="13" />
        <path d="M63 40h6M57.4 53.4l4.3 4.3M44 59v6M30.6 53.4l-4.3 4.3M25 40h-6M30.6 26.6l-4.3-4.3M44 21v-6M57.4 26.6l4.3-4.3" />
      </g>
      <OutlineStick x={30} s={0.78} />
      <OutlineStick x={78} s={0.84} />
      <OutlineStick x={122} s={0.9} />

      {/* The coffee: the spill and its drips run down past the ground onto the page. */}
      <g className="sx-spill" fill="#6B4226">
        <ellipse cx="266" cy="259" rx="14" ry="2" />
        <g className="sx-drip sx-d1">
          <rect x="256" y="260" width="4" height="96" rx="2" />
          <circle cx="258" cy="356" r="3.6" />
        </g>
        <g className="sx-drip sx-d2">
          <rect x="265.5" y="260" width="5" height="64" rx="2.5" />
          <circle cx="268" cy="324" r="4.5" />
        </g>
        <g className="sx-drip sx-d3">
          <rect x="276.5" y="260" width="3" height="38" rx="1.5" />
          <circle cx="278" cy="298" r="2.7" />
        </g>
      </g>

      {/* The winner: walked in from the crowd, shines in the spot. */}
      <g transform={place(196)}>
        <g className="sx-win">
          <StickBody look={LOOKS.castC} mood="glad" id="sx-win" />
        </g>
      </g>
      {/* The coffee Stick: shoved out to the right, surprised, never hurt. */}
      <g transform={place(392)}>
        <g className="sx-lose">
          <StickBody look={{ ...LOOKS.castA, prop: "none" }} mood="surprised" pose="pushed" facing={1} id="sx-lose" />
        </g>
      </g>
      {/* The pusher: an arm's length behind, so no frame reads as a hug. */}
      <g transform={place(306)}>
        <g className="sx-push">
          <StickBody look={LOOKS.castB} mood="focus" pose="push" id="sx-push" />
        </g>
      </g>

      {/* The cup: knocked from the coffee Stick's hand, it lands on its side. */}
      <g transform="translate(258 255) rotate(90) scale(.6)">
        <g className="sx-cup">
          <path d="M-8 -10 L8 -10 L6 10 L-6 10 Z" fill="#F2EDE4" />
          <rect x="-7.5" y="-3" width="15" height="6" fill="#B5764A" />
          <path d="M-8 -10 L8 -10 L6 10 L-6 10 Z" fill="none" stroke="var(--stx-scene-ink)" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      </g>

      <rect x="0" y="260" width="430" height="14" fill="var(--stx-ledge)" />
      <line x1="0" y1="260" x2="430" y2="260" stroke="var(--stx-scene-ink)" strokeWidth="2.4" />
    </svg>
  );
}
