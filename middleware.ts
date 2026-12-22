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

import { NextRequest, NextResponse } from "next/server";

// rokct.ai is a corporate site (Ray 2026-12-22). base_sdk installs its shared
// admin and manager pages in every site; here they answer 404, as nothing
// behind them exists.
export function middleware(request: NextRequest) {
  return NextResponse.rewrite(new URL("/not-a-page", request.url), {
    status: 404,
  });
}

export const config = {
  matcher: ["/admin/:path*", "/manager/:path*", "/link-workspace/:path*"],
};
