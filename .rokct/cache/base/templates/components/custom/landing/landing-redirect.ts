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

// Landing-redirect registry for the generic landing host (app/landing/page.tsx).
//
// Most shells sell on /landing. A shell whose home SDK has its own home page
// and nothing to sell on /landing (the CORTEX studio, Ray 2026-12-19: "you
// can remove it", once the hosting plans were dropped) sends that route
// somewhere else instead. Its home SDK registers ONE line at the marker below
// through its manifest integrations:
//
//   { id: "<sdk>-landing-redirect", to: "/" },
//
// [landingRedirect] answers the FIRST entry's `to` when it is a path on this
// site (it starts with one "/"), and null otherwise. With NOTHING registered
// it answers null and /landing renders exactly as before.
//
// Entries between the markers are injected by the Rokct SDK installer
// (sdk_installer_base.py update_integrations()), the same contract as
// ./plans-query.ts. Do not remove or reformat the marker comments inside the
// array literal.

export interface LandingRedirectEntry {
  /** Stable, unique across SDKs: "<sdk>-landing-redirect". */
  id: string;
  /** A path on this site, such as "/". */
  to: string;
}

export const LANDING_REDIRECTS: LandingRedirectEntry[] = [
  // @rokct-sdk-landing-redirect-start
  // @rokct-sdk-landing-redirect-end
];

/** The path /landing sends visitors to, or null to render the landing. */
export function landingRedirect(entries: LandingRedirectEntry[] = LANDING_REDIRECTS): string | null {
  const to = entries[0]?.to ?? "";
  return to.startsWith("/") && !to.startsWith("//") ? to : null;
}
