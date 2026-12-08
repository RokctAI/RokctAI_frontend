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

// Header-menu registry for the generic landing host
// (components/custom/landing-content.tsx).
//
// Ray, looking at the live site: "menus in header and footer are not
// injected". The footer half a home SDK can already answer by itself - its
// own footer section owns that markup, the way lms_sdk's
// lms-footer-section.tsx renders its own link row. The HEADER half it
// cannot: a home SDK has nowhere to put a header link, because the header
// is generic chrome every shell shares (base_sdk ships
// components/custom/header.tsx since 1.14.0; before that it was the host
// shell's own `requires` file). The landing host is the one thing that
// renders that header, so the seam belongs here.
//
// A home SDK installs a module whose default export is a HeaderMenu and
// registers it with ONE line at the marker below through its manifest
// integrations:
//
//   { id: "<sdk>-header-menu", load: () => import("@/components/custom/landing/<file>") },
//
// [loadHeaderMenu] answers the FIRST entry that loads (one page, one header
// menu, exactly as ./hero-form.ts picks one form and ./plans-query.ts picks
// one query). With NOTHING registered it answers `null`, the resolved menu
// is empty and the header (components/custom/header.tsx, shipped by
// base_sdk since 1.14.0) renders no navigation at all: logo, theme toggle
// and the auth links only.
//
// Since 1.14.0 the menu lives INSIDE that header - inline beside the logo
// from the `lg` breakpoint up, behind a burger button below it - rather
// than in a row under the host's own header, and a HeaderMenu may also
// name `groups` and `actions` (call-to-action buttons at the right-hand end
// of the bar).
//
// Since 1.18.0 the groups open as ONE panel, the way rokct.ai's hand-written
// header did before base shipped one (Ray, 2026-09-09: "no mega menu
// anymore" is a regression; rokct keeps everything its old header had). The
// FIRST group is the panel's lead: its label is the word on the single
// desktop trigger and its items form the panel's first column, without a
// repeated heading; every group after it is a headed column beside it. An
// item may carry a `description` and an `icon`, and one that does renders
// as a card (icon box, label, blurb) rather than a bare link - the three
// platform cards of rokct.ai's Product panel. A menu with no groups renders
// exactly as it did in 1.16.0.
//
// Since 1.21.0 the menu also carries the BRAND declaration (Ray,
// 2026-09-09: "i saw supacharge got a s logo in header, let home sdk
// declare if it needs logo there or not. supacharge text is the logo right
// now until i design an icon"). The header draws the host shell's own
// brand-logo.tsx beside the wordmark, and a shell with no icon of its own
// draws a placeholder there - supacharge-web's is the platform's first
// letter on a dark square, the "S" Ray saw. `brand.logo` lets the home SDK
// say what belongs in that slot: "none" (the wordmark IS the logo), a path
// to a real image, or "auto" (the default: the copy's registered `icon`
// from ./site-metadata.ts when there is one, else the host's own mark).
// The generated /brand-icon letter tile (app/brand-icon/route.tsx) is for
// the browser tab and the share card only and is never drawn here, not
// even when named. [resolveHeaderBrand] is the pure rule and
// [loadHeaderBrand] the loader the header renders through.
//
// Since 1.24.0 the brand declaration also says whether the host's mark
// draws its badge (`badge`: rokct.ai's BETA strip) and whether the brand
// COLLAPSES the way rokct.ai's old header did (`collapse`: the large
// wordmark slides away after load, the mark keeps the visitor's country
// code and a chevron, and the desktop nav fades until the pointer is over
// the bar or the page is scrolled). Ray, 2026-09-09: rokct.ai keeps
// everything its old host header had; a shell that declares neither draws
// the still brand it drew before. An action may also be `secondary`, the
// filled muted button that header drew its "Chat with ROK" as.
//
// Since 1.25.0 an action's icon may also be an IMAGE the shell serves
// itself (`{ src, alt }`, the shape a hero badge's icon takes) beside the
// named glyphs. Ray, 2026-09-09, on the Chrome Web Store mark rokct.ai's
// old header hot-linked from a third party's CDN: "use it but bring it
// local" - so the home SDK installs the file under public/ and names its
// path here; base never names a third-party host.
//
// Since 1.28.0 a collapsing brand that declares NO image (`logo: "none"`,
// the wordmark is the logo) folds into a letter tile rather than into
// nothing (Ray, 2026-09-10, on supacharge.app: "rokctai has logo and name
// that the name fold into logo and menus disapear, this is not in
// supacharge. since supacharge has not icon cant it fold and only leave the
// first letter as its icon?"). The tile is the header's own CSS - the
// first letter of the platform name, [brandLetterOf], in the shell's
// primary colour on the same dark ground the generated /brand-icon tab
// tile draws - and it exists only while the brand is collapsed; the still
// brand of a shell that declares no `collapse` is byte-for-byte what it
// was, and a declared image or the host's mark still folds to that image.
//
// Since 1.29.0 that same icon-less collapsing brand folds differently when
// the platform name carries a DOT (Ray, 2026-09-10: "if sitename has a
// dot, fold dot and what comes after so the s will never show anymore
// unless there is icon, if there is icon it fold further to leave only
// icon"): the dot and everything after it slide away and the text before
// the first dot, [brandStemOf], stays as the wordmark - the letter tile is
// never drawn for a dotted name. [brandFoldsToStem] is the rule. A brand
// with an image keeps folding to that image whatever its name, and an
// undotted icon-less name keeps the 1.28.0 tile.
//
// Since 1.31.0 the country code beside a stem wordmark follows the stem's
// size ([BRAND_STEM_CODE_FONT_SIZE]): the 36px it has beside a mark, or
// the stem's own size where that is smaller, so on a phone the code is
// never larger than the wordmark it sits beside - as it never is beside
// rokct.ai's fixed 44px mark. The code beside a mark or a tile is
// unchanged.
//
// Since 1.36.0 a group may lay its items out in ONE ROW (`layout: "row"`)
// instead of a column, and the menu may name the trigger's word itself
// (`megaLabel`) rather than take the first group's label (Ray, 2026-09-10,
// on supacharge: "header app links first. if possible put mobile apps in
// one row since supa dont have much menu"). The apps group goes first,
// its cards side by side across a wider lead column, and the bar still
// reads the word the shell declares. Also since 1.36.0 the code beside a
// STEM wordmark is capped at the size rokct.ai's original header gave
// its code: the superscript scale of its branding, [BRAND_CODE_SCALE],
// of the 44px mark ([BRAND_CODE_FONT_SIZE], about 12px) - the 36px was
// that header's fallback for a cache with no style, never what rokct
// rendered (Ray, 2026-09-10: "za in supa is big, look at one in rokct,
// original one"). The code beside a mark or a tile is untouched, so
// rokct.ai renders exactly as it did; beside a stem the code still
// follows the stem down ([BRAND_STEM_CODE_FONT_SIZE]) so it never
// outgrows the wordmark.
//
// Entries between the markers below are injected by the Rokct SDK installer
// (sdk_installer_base.py update_integrations()) - the same contract as
// ./hero-sections.ts, ./hero-copy.ts, ./hero-form.ts, ./plans-query.ts and
// ./page-sections.ts, and a separate file for the same reason those are:
// the installer anchors successive entries for a target file after the
// previous entry, whichever marker they named, so one file carries one
// marker and an entry is a single self-contained line with a dynamic import
// (no import statement of its own). Do not remove or reformat the marker
// comments inside the array literal.

import type {
  LandingNavBadge,
  LandingNavItem,
} from "@/components/custom/landing/landing-config";
import {
  loadSiteMetadata,
  type SiteMetadataCopy,
} from "@/components/custom/landing/site-metadata";
import type { SiteDataMode } from "@/lib/site-data/kinds";

/**
 * One fixed destination in the header menu: a route or an external URL the
 * page does not own an anchor for.
 *
 * `label` is the word on screen, so a shell that translates its chrome
 * passes an already-translated string - this module never reaches for an
 * i18n dictionary, because which dictionary a shell uses is the shell's
 * business.
 */
export interface HeaderMenuLink {
  /** Optional stable key; the href stands in when absent. */
  id?: string;
  label: string;
  href: string;
  /** The same vocabulary a floating-nav entry uses: "new" or "soon". */
  badge?: LandingNavBadge;
  /** Open in a new tab with rel="noopener noreferrer". */
  external?: boolean;
  /**
   * One line under the label, shown on the desktop panel only (since
   * 1.18.0). An item with a description or an icon renders as a card.
   */
  description?: string;
  /** The card's icon, named from the small set the header bundles. */
  icon?: HeaderMenuIcon;
}

/**
 * The icons a menu item or action may name (since 1.18.0). A closed set,
 * resolved by components/custom/header-menu.tsx from @remixicon/react, so the
 * header bundles a handful of glyphs and not the whole icon library: "box"
 * (a product), "globe" (the web), "smartphone" (mobile), "message-square"
 * (chat), "zap" (automation), "wrench" (tools), "file-text" (documents)
 * and, since 1.20.0, "chrome" (Remixicon's Chrome mark, for a browser
 * extension action - no third-party asset).
 */
export type HeaderMenuIcon =
  | "box"
  | "globe"
  | "smartphone"
  | "message-square"
  | "zap"
  | "wrench"
  | "file-text"
  | "chrome";

/**
 * An image icon on an action (since 1.25.0): a path the shell serves
 * itself (`/brand/marks/chrome-web-store.svg`, installed by its home SDK)
 * or an absolute URL, and the alt text. The same shape a hero badge's
 * `icon` takes (./hero-config.ts). An empty `src` draws nothing, so an
 * action never shows a broken image. Drawn as a plain <img> at the glyph
 * slot's size (20px), as the header draws a declared brand image. Since
 * 1.26.0 base serves the platform marks itself (./brand-marks.ts:
 * BRAND_MARKS, `/brand/marks/<name>.svg`), so a home SDK may name one of
 * those - typed, `icon: BRAND_MARKS.chromeWebStore`, or as the bare path -
 * and the two monochrome marks are inverted on the dark shell by base.
 */
export interface HeaderMenuImage {
  src: string;
  alt: string;
}

/**
 * What the header's brand slot draws, as the home SDK declares it (since
 * 1.21.0):
 *
 *  - `"none"`: no image at all; the wordmark (the host's branding.tsx) is
 *    the logo. Supacharge until an icon is designed.
 *  - a path (`/images/logo.svg`, or an absolute URL): that image, 32px
 *    square, beside the wordmark.
 *  - `"auto"`, or nothing declared: a REAL icon only. The `icon` the home
 *    SDK registered in ./site-metadata.ts when there is one, else the host
 *    shell's own components/custom/brand-logo.tsx - the mark every shell
 *    rendered before this field existed, so a shell that declares nothing
 *    draws exactly what it drew. The generated `/brand-icon` letter tile is
 *    NEVER the answer here; a path naming it is treated as "auto".
 */
export type HeaderBrandLogo = "auto" | "none" | (string & {});

/** The home SDK's brand declaration for the header (since 1.21.0). */
export interface HeaderBrand {
  /** What the image slot draws; see HeaderBrandLogo. Default "auto". */
  logo?: HeaderBrandLogo;
  /**
   * Whether the wordmark (the host's branding.tsx) renders beside the
   * mark. Default true; only a shell whose image already spells its name
   * turns it off.
   */
  wordmark?: boolean;
  /**
   * Whether the host's brand-logo.tsx draws its badge on the mark (since
   * 1.24.0): rokct.ai's BETA strip, which its old header always showed.
   * Default false. A shell whose brand-logo.tsx has no badge accepts the
   * prop and draws nothing, so the flag is safe on every shell.
   */
  badge?: boolean;
  /**
   * The COLLAPSING brand rokct.ai's old header had (since 1.24.0; Ray,
   * 2026-09-09: rokct.ai keeps everything its old host header had). `true`
   * takes the defaults; an object tunes them; nothing declared keeps the
   * still brand every shell drew before. See HeaderBrandCollapse.
   */
  collapse?: boolean | HeaderBrandCollapse;
}

/**
 * How the brand slot moves after the page loads, rokct.ai's old
 * components/custom/header.tsx as the model:
 *
 *  - the mark is drawn at 44px (with its badge when `badge` is on) and the
 *    wordmark large beside it; `delayMs` after mount the wordmark slides
 *    away, a chevron appears after the mark, and the country code the
 *    resolver answers (rokct.ai: the visitor's code from its branding
 *    cache) slides in beside it;
 *  - the desktop nav fades with the wordmark and comes back while the
 *    pointer is over the header or the page is scrolled; the actions, the
 *    theme toggle and the auth links stay.
 *
 * `code` runs on the client only, once, after mount; it may answer the
 * bare text, or the text with the inline style the host wants on it (the
 * scale and baseline offset rokct.ai's branding carries). Nothing, or an
 * empty string, draws no code and the mark collapses on its own.
 *
 * With `logo: "none"` (since 1.28.0) there is no mark to leave behind, so
 * the wordmark folds into a letter tile the header draws itself: the
 * platform name's first letter ([brandLetterOf]) in the primary colour on
 * the tab tile's dark ground, 44px like a mark, the code and the chevron
 * beside it. Before the collapse the wordmark alone shows, as declared.
 * When that name carries a dot (since 1.29.0) there is no tile: the dot
 * and what follows it fold away and the stem ([brandStemOf]) stays as
 * the wordmark, the code and the chevron beside it.
 */
export interface HeaderBrandCollapse {
  /** Milliseconds after mount before the wordmark slides away. Default 1500. */
  delayMs?: number;
  /** The text beside the collapsed mark, resolved on the client. */
  code?: () => HeaderBrandCode | string | null | undefined;
}

/** What [HeaderBrandCollapse.code] may answer: the text and its inline style. */
export interface HeaderBrandCode {
  text: string;
  /** Inline CSS on the text (React's CSSProperties shape), merged over the header's own. */
  style?: Record<string, string | number>;
}

/**
 * What a home SDK supplies for the header.
 *
 * `anchors` is the interesting half. It names SECTION ids, not hrefs, and
 * the host resolves each one against the nav it has already computed for
 * this render - the list that has been through every section's
 * `meta.renders` predicate. So:
 *
 *  - the label and the badge come from the `meta.nav` entry the home SDK
 *    already owns, and are never restated here (one place to edit when a
 *    section stops being new);
 *  - an id whose section did not render is DROPPED, not linked. A header
 *    link can therefore never scroll to an anchor that is not on the page -
 *    which is the whole reason the `renders` predicate was added to
 *    PageSectionMeta in the first place, and the mistake a second,
 *    hand-written list of hrefs would reintroduce.
 *
 * `links` are appended after the anchors for destinations the page has no
 * section for (a route, an app-store URL). They are taken at face value, so
 * a home SDK must only list a destination that actually resolves.
 */
export interface HeaderMenu {
  anchors?: string[];
  links?: HeaderMenuLink[];
  /**
   * Labelled columns of links, rendered after the flat entries as ONE
   * desktop panel under the first group's label (since 1.18.0; 1.14.0 to
   * 1.16.0 opened a dropdown per group). Optional; a menu that names only
   * `anchors`/`links` is resolved exactly as it was before.
   */
  groups?: HeaderMenuGroup[];
  /**
   * The word on the desktop trigger that opens the groups panel (since
   * 1.36.0). Without it the trigger reads the FIRST group's label, as it
   * has since 1.18.0; with it a shell may put any group first (the apps,
   * in a row) while the bar still reads what the shell declares. Blank
   * or whitespace is treated as absent. The trigger's badge, when any,
   * is still the first group's.
   */
  megaLabel?: string;
  /**
   * Call-to-action buttons at the right-hand end of the header bar, ahead
   * of the theme toggle and the auth links. Optional and new in 1.14.0.
   */
  actions?: HeaderMenuAction[];
  /**
   * How the header draws the brand (since 1.21.0; Ray, 2026-09-09: "let
   * home sdk declare if it needs logo there or not"). Optional; a menu
   * that leaves it out draws the host's own mark beside the wordmark,
   * exactly as before.
   */
  brand?: HeaderBrand;
  /**
   * Whether the header draws the registered Log in / Sign up pair (since
   * 1.73.0; Ray, 2026-12-08: rokct.ai is a corporate site and loses login
   * and signup). `false` hides the pair on the bar and in the burger panel
   * whatever SDK registered it; absent or `true` draws it as before.
   */
  auth?: boolean;
}

/**
 * One entry of a group: a fixed link, or `{ anchor }` naming a SECTION id
 * that is resolved against the live nav the same way a top-level anchor is
 * (and dropped the same way when its section is not on the page).
 */
export type HeaderMenuGroupItem = HeaderMenuLink | { anchor: string };

/**
 * A labelled column of the header's panel. The label and badge are the
 * group's own (a group is not a section, so there is no `meta.nav` entry to
 * lift them from); its items follow the anchor and link rules above. A
 * group whose every item was dropped is dropped with them, so a label never
 * opens an empty list. The first group's label is the desktop trigger.
 */
export interface HeaderMenuGroup {
  /** Stable, unique in the menu. */
  id: string;
  label: string;
  badge?: LandingNavBadge;
  items: HeaderMenuGroupItem[];
  /**
   * How the desktop panel lays the group's items out (since 1.36.0).
   * `"column"` (the default, and everything before 1.36.0) stacks them;
   * `"row"` puts them side by side in ONE row - cards keep their icon,
   * label and blurb and shrink to share the width. A row group that
   * leads the panel widens the lead column to fit; a later row group
   * spans its headed column. The burger's stacked list ignores it.
   */
  layout?: HeaderMenuGroupLayout;
}

/** The two layouts a group's items may take in the desktop panel (1.36.0). */
export type HeaderMenuGroupLayout = "column" | "row";

/**
 * A call-to-action button in the header bar (rokct.ai's "Add the Chrome
 * extension" is the model). `primary` paints the platform's primary colour;
 * `ghost` is an outlined button; `secondary` (since 1.24.0) is the filled
 * muted button rokct.ai's old header drew its "Chat with ROK" as, in the
 * shell's secondary tokens. Taken at face value like a link.
 */
export interface HeaderMenuAction {
  /** Stable, unique in the menu. */
  id: string;
  label: string;
  href: string;
  variant?: "primary" | "ghost" | "secondary";
  /** Open in a new tab with rel="noopener noreferrer". */
  external?: boolean;
  /**
   * A glyph drawn before the label (since 1.20.0), named from the same
   * closed set as an item's, or (since 1.25.0) an image the shell serves
   * itself - rokct.ai's extension button carries the Chrome Web Store mark
   * its old header hot-linked, now at `/brand/marks/chrome-web-store.svg`.
   * Without one the button is label only, as before.
   */
  icon?: HeaderMenuIcon | HeaderMenuImage;
}

/** The shape of a registered menu module. */
export interface HeaderMenuModule {
  default: HeaderMenu | null;
}

export interface HeaderMenuEntry {
  /** Stable, unique across SDKs: "<sdk>-header-menu". */
  id: string;
  load: () => Promise<HeaderMenuModule>;
}

export const HEADER_MENU: HeaderMenuEntry[] = [
  // @rokct-sdk-header-menu-start
  // @rokct-sdk-header-menu-end
];

/**
 * One resolved entry, ready to render: an in-page anchor lifted from the
 * live nav, or a fixed link.
 */
export interface HeaderMenuItem {
  /** Unique on the row: the section id, or the link's id, else its href. */
  key: string;
  label: string;
  href: string;
  badge?: LandingNavBadge;
  external?: boolean;
  /** Carried from the link (since 1.18.0); an anchor has neither. */
  description?: string;
  icon?: HeaderMenuIcon;
}

/**
 * The menu the header should render: every named anchor that is actually on
 * the page, in the order the home SDK named them, then its fixed links.
 *
 * `nav` is the host's live nav for this render. An anchor id missing from it
 * is silently skipped - the section is not on the page, so neither is its
 * link. A `null` menu, or one that resolves to nothing, yields an empty
 * array and the host then renders no row at all.
 */
/**
 * How an anchor entry becomes a link (1.47.0): the page's own fragment by
 * default (`#id`, the landing resolving its menu against its own nav), or,
 * through [anchorHrefOn], the fragment on another route - what the site
 * frame uses on a page that is not the landing, so "Pricing" in the header
 * of /about still leads to the landing's pricing section.
 */
export type HeaderAnchorHref = (id: string) => string;

/** The default: the anchor on the current page. */
export const sameAnchorHref: HeaderAnchorHref = (id) => `#${id}`;

/** The anchor on `route`: `/landing#pricing` for `anchorHrefOn("/landing")("pricing")`. */
export function anchorHrefOn(route: string): HeaderAnchorHref {
  const base = route.trim().replace(/#.*$/, "");
  return (id) => `${base}#${id}`;
}

export function resolveHeaderMenuItems(
  menu: HeaderMenu | null,
  nav: LandingNavItem[],
  anchorHref: HeaderAnchorHref = sameAnchorHref,
): HeaderMenuItem[] {
  if (!menu) return [];

  const byId = new Map(nav.map((item) => [item.id, item]));
  const items: HeaderMenuItem[] = [];

  for (const id of menu.anchors ?? []) {
    const entry = byId.get(id);
    if (!entry) continue;
    items.push({
      key: id,
      label: entry.label,
      href: anchorHref(entry.id),
      badge: entry.badge,
    });
  }

  for (const link of menu.links ?? []) {
    items.push({
      key: link.id ?? link.href,
      label: link.label,
      href: link.href,
      badge: link.badge,
      external: link.external,
      description: link.description,
      icon: link.icon,
    });
  }

  return items;
}

/** A group with its items resolved: ready to render as a panel column. */
export interface HeaderMenuResolvedGroup {
  id: string;
  label: string;
  badge?: LandingNavBadge;
  items: HeaderMenuItem[];
  /** As declared, defaulted: "row" only when the group asked for it (1.36.0). */
  layout: HeaderMenuGroupLayout;
}

/** Everything the header renders, resolved against the page's live nav. */
export interface ResolvedHeaderMenu {
  /** The flat entries, as [resolveHeaderMenuItems] answers them. */
  items: HeaderMenuItem[];
  /** The panel's columns, each with at least one item; the first leads. */
  groups: HeaderMenuResolvedGroup[];
  /** The call-to-action buttons, in the order the home SDK named them. */
  actions: HeaderMenuAction[];
  /**
   * The declared trigger word, trimmed, or null when the shell declared
   * none (1.36.0); [megaTriggerLabel] answers the word the bar shows.
   */
  megaLabel: string | null;
}

const EMPTY_HEADER_MENU: ResolvedHeaderMenu = { items: [], groups: [], actions: [], megaLabel: null };

/**
 * The declared group layout, defaulted (1.36.0): "row" when asked for,
 * "column" for anything else, including nothing and a value the type
 * does not know.
 */
export function resolveHeaderMenuGroupLayout(
  layout: HeaderMenuGroupLayout | null | undefined,
): HeaderMenuGroupLayout {
  return layout === "row" ? "row" : "column";
}

/**
 * The word on the desktop trigger (1.36.0): the menu's `megaLabel` when
 * it declared one, else the first group's label as it was since 1.18.0;
 * null with no groups, when the header draws no trigger at all.
 */
export function megaTriggerLabel(menu: Pick<ResolvedHeaderMenu, "groups" | "megaLabel">): string | null {
  if (menu.groups.length === 0) return null;
  return menu.megaLabel ?? menu.groups[0].label;
}

/**
 * The whole menu the header should render: [resolveHeaderMenuItems]'s flat
 * list, then every group with at least one item left after its anchors were
 * resolved by the same drop-missing rule, then the actions as declared.
 * A `null` menu resolves to three empty lists and the header renders no
 * navigation.
 */
export function resolveHeaderMenu(
  menu: HeaderMenu | null,
  nav: LandingNavItem[],
  anchorHref: HeaderAnchorHref = sameAnchorHref,
): ResolvedHeaderMenu {
  if (!menu) return EMPTY_HEADER_MENU;

  const byId = new Map(nav.map((item) => [item.id, item]));
  const groups: HeaderMenuResolvedGroup[] = [];

  for (const group of menu.groups ?? []) {
    const items: HeaderMenuItem[] = [];
    for (const entry of group.items) {
      if ("anchor" in entry) {
        const nav = byId.get(entry.anchor);
        if (!nav) continue;
        items.push({
          key: entry.anchor,
          label: nav.label,
          href: anchorHref(nav.id),
          badge: nav.badge,
        });
      } else {
        items.push({
          key: entry.id ?? entry.href,
          label: entry.label,
          href: entry.href,
          badge: entry.badge,
          external: entry.external,
          description: entry.description,
          icon: entry.icon,
        });
      }
    }
    if (items.length === 0) continue;
    groups.push({
      id: group.id,
      label: group.label,
      badge: group.badge,
      items,
      layout: resolveHeaderMenuGroupLayout(group.layout),
    });
  }

  const megaLabel = menu.megaLabel?.trim() || null;

  return {
    items: resolveHeaderMenuItems(menu, nav, anchorHref),
    groups,
    actions: [...(menu.actions ?? [])],
    megaLabel,
  };
}

/**
 * Whether the header draws its OWN "Log in" / "Sign up" pair for a
 * visitor with no session (1.38.0): the 1.35.0 `local` rule
 * (landing-page.ts's dropBackendOnlyActions drops the DECLARED sign-in /
 * sign-up actions) applied to the header's own surface. A shell that
 * declares `"data": "local"` has no backend, so the two routes auth_sdk
 * would serve are dead and the pair is skipped; "backend", "hybrid" and
 * an undeclared mode (every caller that passes none, as before) draw it.
 * Pure: the header takes the mode as a prop, read on the server by the
 * page through `siteDataMode()`, so the "use client" header never imports
 * the server-only reader.
 */
export function showsHeaderAuth(dataMode: SiteDataMode | undefined): boolean {
  return dataMode !== "local";
}

/**
 * Loads the first registered menu. An entry that fails to load is logged
 * and skipped in favour of the next one; `null` when nothing is registered
 * or nothing loads, and the header then carries no menu.
 */
export async function loadHeaderMenu(): Promise<HeaderMenu | null> {
  for (const entry of HEADER_MENU) {
    try {
      return (await entry.load()).default;
    } catch (error) {
      console.error(`[landing] failed to load header menu "${entry.id}":`, error);
    }
  }
  return null;
}

/**
 * The brand slot, resolved: `"none"` draws nothing, `"host"` draws the
 * host shell's own brand-logo.tsx, `{ src }` draws that image.
 */
export type ResolvedHeaderBrandLogo = "none" | "host" | { src: string };

/** What the header renders in its brand link, resolved by [resolveHeaderBrand]. */
export interface ResolvedHeaderBrand {
  logo: ResolvedHeaderBrandLogo;
  /** Whether the wordmark renders; true unless the home SDK said otherwise. */
  wordmark: boolean;
  /** Whether the host's mark draws its badge; false unless declared (1.24.0). */
  badge: boolean;
  /** The collapsing brand, with its defaults filled in; null for a still brand (1.24.0). */
  collapse: ResolvedHeaderBrandCollapse | null;
}

/** [HeaderBrandCollapse] with every default filled in. */
export interface ResolvedHeaderBrandCollapse {
  delayMs: number;
  code: (() => HeaderBrandCode | string | null | undefined) | null;
}

/** The wordmark slides away this long after mount unless the home SDK said otherwise. */
export const DEFAULT_BRAND_COLLAPSE_DELAY_MS = 1500;

/**
 * The collapse declaration with its defaults filled in: `true` is the
 * defaults, an object overrides them, `false` or nothing is a still brand.
 */
export function resolveHeaderBrandCollapse(
  collapse: boolean | HeaderBrandCollapse | null | undefined,
): ResolvedHeaderBrandCollapse | null {
  if (!collapse) return null;
  const declared = collapse === true ? {} : collapse;
  const delayMs =
    typeof declared.delayMs === "number" && Number.isFinite(declared.delayMs) && declared.delayMs >= 0
      ? declared.delayMs
      : DEFAULT_BRAND_COLLAPSE_DELAY_MS;
  return { delayMs, code: typeof declared.code === "function" ? declared.code : null };
}

/**
 * The letter a collapsing brand with no image folds into (since 1.28.0):
 * the first letter or digit of `name`, uppercased - the rule the generated
 * /brand-icon tab tile applies to its host (app/brand-icon/route.tsx), so
 * the header's tile and the tab's agree. Any script counts ("éclair" gives
 * "É"); a name with no letter or digit, or no name, gives "" and the
 * header draws no tile.
 */
export function brandLetterOf(name: string | null | undefined): string {
  if (!name) return "";
  const match = name.match(/[\p{L}\p{N}]/u);
  return match ? match[0].toUpperCase() : "";
}

/**
 * Whether a resolved brand folds into the letter tile (since 1.28.0): only
 * a COLLAPSING brand that declared no image. A still brand never does,
 * whatever its logo; a collapsing brand with a declared image or the
 * host's own mark keeps folding to that mark, as in 1.24.0.
 */
export function brandFoldsToLetter(brand: ResolvedHeaderBrand): boolean {
  return brand.collapse !== null && brand.logo === "none";
}

/**
 * The stem a DOTTED name folds to (since 1.29.0): the text before the
 * first "." of `name` (trimmed), so "a.b.c" gives "a" and "x." gives "x".
 * `null` for a name with no dot, one that starts with the dot (".x" has
 * nothing before it) and no name at all - none of those is dotted for
 * this rule and the header keeps its 1.28.0 behaviour. No brand string
 * is known here: whatever name the shell shows is the one that folds.
 */
export function brandStemOf(name: string | null | undefined): string | null {
  const trimmed = name?.trim() ?? "";
  const dot = trimmed.indexOf(".");
  if (dot <= 0) return null;
  return trimmed.slice(0, dot);
}

/**
 * The stem as it is DISPLAYED (since 1.39.0): [brandStemOf] with its first
 * character upper-cased, so "acme.school" folds to "Acme" on the bar and in
 * the hero while the full name - the title, the aria-label, the metadata,
 * the suffix that slides away - stays exactly what the shell declared,
 * lower case and all. Only the first character changes (`toUpperCase()`
 * on it alone, so "acme" is "Acme" and "ACME" or "Acme" are themselves);
 * a name with no stem answers `null` as [brandStemOf] does, so an undotted
 * name is never touched - the letter tile, the whole-name hero wordmark
 * and the still brand render what they rendered. The rule is one place:
 * the header and the hero both ask here, never capitalise on their own.
 */
export function brandStemLabel(name: string | null | undefined): string | null {
  const stem = brandStemOf(name);
  if (stem === null) return null;
  return stem.charAt(0).toUpperCase() + stem.slice(1);
}

/**
 * Whether a resolved brand folds to the stem of `name` (since 1.29.0):
 * a COLLAPSING brand that declared no image, keeps its wordmark and whose
 * name has a stem ([brandStemOf]). The header asks this BEFORE
 * [brandFoldsToLetter], so a dotted name never draws the letter tile; a
 * brand with a declared image, a registered icon or the host's own mark
 * folds to that mark whatever its name, and a still brand never folds.
 */
export function brandFoldsToStem(
  brand: ResolvedHeaderBrand,
  name: string | null | undefined,
): boolean {
  return brandFoldsToLetter(brand) && brand.wordmark && brandStemOf(name) !== null;
}

/**
 * The stem wordmark's font size (since 1.29.0), a CSS expression the
 * header sets inline with `--brand-chars`, the FULL name's character
 * count: the large wordmark's 60px when the name fits, else what fits
 * a width budget of 20vw + 140px, at 0.6em per character - a bound that
 * covers a bold, tightly tracked wordmark of any letters, so the whole
 * name never widens the bar before the fold and the stem, at the same
 * size, leaves room for the code, the chevron and the burger after it.
 * 17 characters: about 21px at 390 (at most 218px of text), 29px at 768
 * (294px), 39px at 1280 (396px); up to 11 characters stay at 60px at
 * 1280. Pure CSS, nothing measured: a name of 5 letters at 60px is
 * exactly what 1.24.0 tuned the slot for and reads the same as before.
 */
export const BRAND_STEM_FONT_SIZE = "min(60px, calc((20vw + 140px) / (var(--brand-chars) * 0.6)))";

/**
 * The size of the collapsed brand's mark, tile and slot, in px: the 44px
 * rokct.ai's original header drew its mark at (since 1.24.0 the header
 * has drawn it so; named here since 1.36.0 because the code's size is
 * derived from it).
 */
export const BRAND_MARK_SIZE_PX = 44;

/**
 * The country code's scale (since 1.36.0): the superscript rokct.ai's
 * branding draws its code at, 0.28 of the text it sits beside - the
 * "noticeably small superscript" its original header rendered once the
 * branding cache's style was laid over the span. That header named 36px
 * inline and then spread the cache's style over it, so 36px was only the
 * fallback for a cache with no style; what rokct.ai showed was the 0.28em.
 * No brand string, no colour: a proportion.
 */
export const BRAND_CODE_SCALE = 0.28;

/**
 * The country code's cap beside a STEM wordmark (since 1.36.0):
 * [BRAND_CODE_SCALE] of the 44px mark - about 12px - the size the
 * original superscript takes beside the thing the original header sat
 * it beside. Until 1.32.0 the stem's code was capped at 36px, the
 * original header's fallback, and beside a wordmark it read almost as
 * large as the name (Ray, 2026-09-10: "za in supa is big, look at one in
 * rokct, original one"). The code beside a MARK or a tile does not read
 * this: it keeps the header's 1.24.0 36px class, so rokct.ai's code is
 * exactly what it was.
 */
export const BRAND_CODE_FONT_SIZE = `calc(${BRAND_MARK_SIZE_PX}px * ${BRAND_CODE_SCALE})`;

/**
 * The country code's font size beside a STEM wordmark (since 1.31.0; the
 * cap is 1.36.0's). A stem wordmark is not the same on every viewport -
 * [BRAND_STEM_FONT_SIZE] shrinks it to fit the bar - and a fixed code
 * outgrew it on a phone (17 characters at 390: a 21px stem beside what
 * was then a 36px code). So the code takes its own cap
 * ([BRAND_CODE_FONT_SIZE], about 12px) wherever the stem is at least that
 * large - every name that fits a phone - else the stem's size, so the
 * code follows the wordmark it sits beside and is never larger than it.
 * The header sets it inline on the code with the same `--brand-chars`
 * the stem takes.
 */
export const BRAND_STEM_CODE_FONT_SIZE = `min(${BRAND_CODE_FONT_SIZE}, ${BRAND_STEM_FONT_SIZE})`;

/**
 * The generated favicon route base_sdk installs at app/brand-icon/route.tsx
 * (app/lib/site-metadata.ts's GENERATED_BRAND_ICON, restated here because
 * that module reaches for node:fs and this one is bundled for the
 * browser). The letter tile is for the tab and the share card only.
 */
const GENERATED_BRAND_ICON_PATH = "/brand-icon";

/** True for the generated letter tile, as a path or behind any origin. */
export function isGeneratedBrandIcon(path: string): boolean {
  const bare = path.trim().replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+/i, "");
  return (
    bare === GENERATED_BRAND_ICON_PATH ||
    bare.startsWith(`${GENERATED_BRAND_ICON_PATH}?`) ||
    bare.startsWith(`${GENERATED_BRAND_ICON_PATH}/`)
  );
}

/**
 * The pure rule for the header's brand slot (since 1.21.0). `brand` is the
 * home SDK's declaration (the menu's `brand`, or nothing when no menu is
 * registered or it declares none); `copy` is the registered site-metadata
 * copy, of which only `icon` matters, or null when it was not loaded.
 *
 *  - `logo: "none"` answers no image.
 *  - an explicit path answers that path, unless it names the generated
 *    /brand-icon tile, which falls through to the "auto" rule.
 *  - `"auto"` (or nothing) answers the copy's `icon` when it is a real one,
 *    else "host": the host shell's own brand-logo.tsx.
 *
 * The generated tile is never the answer, whatever was declared. `badge`
 * and `collapse` (1.24.0) are carried through with their defaults filled
 * in, whichever branch answers the logo.
 */
export function resolveHeaderBrand(
  brand: HeaderBrand | null | undefined,
  copy: Pick<SiteMetadataCopy, "icon"> | null | undefined,
): ResolvedHeaderBrand {
  const wordmark = brand?.wordmark !== false;
  const badge = brand?.badge === true;
  const collapse = resolveHeaderBrandCollapse(brand?.collapse);
  const declared = brand?.logo?.trim() ?? "";
  if (declared === "none") return { logo: "none", wordmark, badge, collapse };
  if (declared && declared !== "auto" && !isGeneratedBrandIcon(declared)) {
    return { logo: { src: declared }, wordmark, badge, collapse };
  }
  const icon = copy?.icon?.trim() ?? "";
  if (icon && !isGeneratedBrandIcon(icon)) {
    return { logo: { src: icon }, wordmark, badge, collapse };
  }
  return { logo: "host", wordmark, badge, collapse };
}

/** True when the declaration needs the registered copy to resolve. */
export function headerBrandNeedsCopy(brand: HeaderBrand | null | undefined): boolean {
  const declared = brand?.logo?.trim() ?? "";
  return declared === "" || declared === "auto" || isGeneratedBrandIcon(declared);
}

/**
 * Loads the registered menu's brand declaration and, only when the rule
 * needs it (nothing declared, "auto", or the refused tile), the registered
 * site-metadata copy, and answers [resolveHeaderBrand]. Never throws: a
 * copy that fails to load is logged and the host's own mark is drawn, so
 * the header always renders.
 */
export async function loadHeaderBrand(): Promise<ResolvedHeaderBrand> {
  const brand = (await loadHeaderMenu())?.brand ?? null;
  let copy: Pick<SiteMetadataCopy, "icon"> | null = null;
  if (headerBrandNeedsCopy(brand)) {
    try {
      copy = await loadSiteMetadata();
    } catch (error) {
      console.error("[landing] failed to load the site copy for the header brand:", error);
    }
  }
  return resolveHeaderBrand(brand, copy);
}
