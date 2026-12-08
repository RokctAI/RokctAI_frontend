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

// GET /screens/<step>.svg: one app screen as an SVG, from the app repo's
// marketing/tour/svg/<step>.clean.svg (Ray, 2026-12-08: use the SVG
// renders, trimmed). Those files are review sheets: a "SHIPPED" chip, a
// title and a phone frame around the screen. This route trims them to the
// screen alone (the 1080 x 1920 box at 34, 68) and serves them as
// image/svg+xml, which GitHub's raw host does not. A true vector render of
// the screen, <step>.vector.svg (the tour records it on the emulator since
// shared-workflows' tour_vector.dart; real shapes and text, no frame), is
// served first and as is; the trimmed picture SVG is the fallback. Cached
// for an hour; an unknown or unreadable screen is a 404 and the page falls
// back to the tour's PNG.

import { NextResponse } from "next/server";

import { STICKS_TOUR_SVG_RAW, trimTourSvg } from "@/components/custom/landing/sticks-sources";

const NAME = /^sticks-[a-z0-9-]+\.svg$/;

export async function GET(_request: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  if (!NAME.test(file)) return new NextResponse(null, { status: 404 });
  const load = async (name: string) => {
    const response = await fetch(`${STICKS_TOUR_SVG_RAW}/${name}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    return response.ok ? response.text() : null;
  };
  try {
    const vector = await load(file.replace(/\.svg$/, ".vector.svg"));
    const svg = vector?.includes("<svg") ? vector : trimTourSvg((await load(file.replace(/\.svg$/, ".clean.svg"))) ?? "");
    if (!svg) return new NextResponse(null, { status: 404 });
    return new NextResponse(svg, {
      headers: {
        "content-type": "image/svg+xml; charset=utf-8",
        "cache-control": "public, max-age=3600, s-maxage=3600",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
