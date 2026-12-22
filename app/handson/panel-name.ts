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

// The hub's control panel belongs to Sticks Platforms, not to the corporate
// site it is served from (Ray 2026-12-17: for this product the company is
// Sticks Platforms). The site's own pages keep PLATFORM_NAME.
export const PANEL_COMPANY = "Sticks Platforms";
export const PANEL_NAME = `${PANEL_COMPANY} Control`;

/** Whether a path is one of the panel's pages. */
export function isPanelPath(pathname: string | null): boolean {
  return pathname === "/handson" || !!pathname?.startsWith("/handson/");
}
