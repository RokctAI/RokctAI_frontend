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

// base_sdk's reader of the site's own data/ folder, for the node suites: what a test puts here is what the site has.

export const siteData: { legal?: Record<string, { title: string; markdown: string }> } = {};

export const hasSiteData = (kind: "legal") => Boolean(siteData[kind]);
export const readSiteData = (kind: "legal") => siteData[kind];
