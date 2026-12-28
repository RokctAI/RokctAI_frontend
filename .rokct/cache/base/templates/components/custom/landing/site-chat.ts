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

// The chat on a site (base_sdk 1.89.0; agent queue items 1050 and 1051). Ray, 2026-12-26: "Chat is needed for my
// businesses. Sticks, cortex, Polaris and supacharge", then "Yes, build it"; "It should not eat tokens when visitor open it
// and not send anything"; "you must take details from them like names email or number", then "Yes, use this form".
//
// One chat for every site. Base holds the button, the sheet, the form and the way to the server; a home SDK says whose chat
// it is, how it looks and what the site says of itself, in one module that it registers at the marker below:
//
//   { id: "<sdk>-site-chat", load: () => import("@/components/custom/landing/<sdk>-site-chat") },
//
// With nothing registered there is no chat, and the server is never asked. With one, the button shows only once the owner
// has switched the chat on in the Sticks app (Tasks, Business, Website chat), so a site can carry this and show nothing.
//
// Entries between the markers are injected by the Rokct SDK installer (sdk_installer_base.py update_integrations()), the
// same contract as ./back-to-top-style.ts. Do not remove or reformat the marker comments inside the array literal.

/** Every colour as CSS; the fonts as a CSS font-family. */
export interface SiteChatLook {
  /** The "Ask us" button. */
  button: string;
  onButton: string;
  /** The sheet, and the boxes that stand on it. */
  panel: string;
  ground: string;
  /** What the visitor says, and what is said to them. */
  accent: string;
  onAccent: string;
  theirs: string;
  ink: string;
  soft: string;
  line: string;
  font?: string;
}

export interface SiteChatLink {
  label: string;
  href: string;
}

export interface SiteChatConfig {
  /** The site's own public name, "example.com": the server finds the business by it, and reads the facts from there. */
  site: string;
  /** As a visitor knows it: "AI helper at <business>". */
  business: string;
  /** Fixed words in the page. {name} is the Stick that answers. */
  greeting: string;
  /** The line at the foot. */
  note: string;
  /** Under the first answer: where a visitor goes on. */
  link?: SiteChatLink;
  /** Another way to a person, on the card that passes the chat on. */
  other?: SiteChatLink;
  /** For pupils: the form asks who is there, and takes a parent's or guardian's details from a pupil. */
  pupils?: boolean;
  look: SiteChatLook;
  /** For a site with a dark and a light side: this one in the dark. Without it, one look for both. */
  darkLook?: SiteChatLook;
  /** What the Stick may know, on the server only: what this site says in public, and the site's own rules. */
  facts: () => Promise<SiteChatFacts> | SiteChatFacts;
}

export interface SiteChatFacts {
  /** 24 000 letters at most. */
  facts: string;
  /** Twelve at most, 300 letters each. */
  rules: string[];
  /** An SDK, and the rule that holds while the platform keeps it locked for this business: only the platform knows. */
  locked?: Record<string, string>;
}

export interface SiteChatModule {
  default: SiteChatConfig;
}

export interface SiteChatEntry {
  /** Stable, unique across SDKs: "<sdk>-site-chat". */
  id: string;
  load: () => Promise<SiteChatModule>;
}

export const SITE_CHATS: SiteChatEntry[] = [
  // @rokct-sdk-site-chat-start
  // @rokct-sdk-site-chat-end
];

/** The site's chat, or null: none registered, or its module is broken (a page never fails for it). */
export async function loadSiteChat(entries: readonly SiteChatEntry[] = SITE_CHATS): Promise<SiteChatConfig | null> {
  const entry = entries[0];
  if (!entry) return null;
  try {
    return (await entry.load()).default ?? null;
  } catch (error) {
    console.error(`[site-chat] failed to load "${entry.id}":`, error);
    return null;
  }
}

/** Every word of a page's config that a visitor reads, one a line: strings under these keys are not words. */
const NO_WORDS = new Set(["id", "href", "src", "icon", "look", "key", "className", "stick", "step", "tone", "kind", "image", "video"]);

export function wordsOf(part: unknown): string[] {
  if (typeof part === "string") return part.trim() ? [part.replace(/\s+/g, " ").trim()] : [];
  if (Array.isArray(part)) return part.flatMap(wordsOf);
  if (part && typeof part === "object") return Object.entries(part).flatMap(([key, value]) => (NO_WORDS.has(key) ? [] : wordsOf(value)));
  return [];
}

const LOOK_VARIABLES: Record<keyof SiteChatLook, string> = {
  button: "--rc-button",
  onButton: "--rc-on-button",
  panel: "--rc-panel",
  ground: "--rc-ground",
  accent: "--rc-accent",
  onAccent: "--rc-on-accent",
  theirs: "--rc-theirs",
  ink: "--rc-ink",
  soft: "--rc-soft",
  line: "--rc-line",
  font: "--rc-font",
};

function block(selector: string, look: SiteChatLook): string {
  const lines = (Object.keys(LOOK_VARIABLES) as (keyof SiteChatLook)[])
    .filter((key) => look[key])
    // A look is ours, never a visitor's; still nothing in it can end the rule.
    .map((key) => `${LOOK_VARIABLES[key]}:${String(look[key]).replace(/[;{}<>]/g, "")}`);
  return `${selector}{${lines.join(";")}}`;
}

/** The look as a style sheet: `.rc-chat`, and the dark one under the page's dark class. */
export function lookCss(config: Pick<SiteChatConfig, "look" | "darkLook">): string {
  return block(".rc-chat", config.look) + (config.darkLook ? block(".dark .rc-chat", { ...config.look, ...config.darkLook }) : "");
}

// -- the form, checked in the page as the server checks it (pulsar.website_chat _who): no model has a part in it ----------

/** The site's page on people's details, for the form: the first published document that is named for it. */
export function privacyLink(terms: readonly { name: string; title: string }[]): string | undefined {
  const page = terms.find((t) => /privacy|popia/i.test(`${t.title} ${t.name}`));
  return page && `/legal/${encodeURIComponent(page.name)}`;
}
