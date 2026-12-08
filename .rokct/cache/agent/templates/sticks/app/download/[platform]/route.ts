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

// GET /download/<platform>: the newest Sticks build for that platform, as a
// 302 (Ray, 2026-12-07: hide the direct GitHub link the way Supacharge's
// /download/<platform> does). The landing's buttons point here, so a
// visitor sees usesticks.com/download/android, never the release URL. The
// release read is loadDownloads(), cached for an hour. No file for the
// platform (or GitHub unreadable) sends the visitor to the releases page;
// an unknown platform is a 404. A prefetch gets 204, never a download.

import { NextResponse } from "next/server";

import { loadDownloads } from "@/components/custom/landing/sticks-sources.server";

const PLATFORMS = ["android", "windows", "chrome"] as const;
type Platform = (typeof PLATFORMS)[number];

function isPrefetch(request: Request): boolean {
  const h = request.headers;
  return (
    h.get("next-router-prefetch") === "1" ||
    h.get("rsc") === "1" ||
    h.get("purpose") === "prefetch" ||
    (h.get("sec-purpose") ?? "").includes("prefetch")
  );
}

export async function GET(request: Request, context: { params: Promise<{ platform: string }> }) {
  const { platform } = await context.params;
  if (!(PLATFORMS as readonly string[]).includes(platform)) {
    return NextResponse.json({ error: "Unknown platform" }, { status: 404 });
  }
  if (isPrefetch(request)) return new NextResponse(null, { status: 204 });
  const downloads = await loadDownloads();
  const link = downloads[platform as Platform];
  return NextResponse.redirect(link ? link.url : downloads.releaseUrl, {
    status: 302,
    headers: { "cache-control": "no-store" },
  });
}
