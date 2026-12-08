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

import { useEffect } from "react";
import { SessionProvider as NextAuthSessionProvider } from "next-auth/react";

import {
  SIGNUP_SOURCE_COOKIE,
  sourceCookie,
  sourceFromRequest,
} from "@/app/(auth)/signup-source";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  // Where the visitor came from, saved once on their first page (1.17.0).
  // Written here rather than in middleware so signed-out pages stay cacheable.
  useEffect(() => {
    if (document.cookie.split("; ").some((c) => c.startsWith(SIGNUP_SOURCE_COOKIE + "="))) return;
    const src = sourceFromRequest(new URL(window.location.href), document.referrer || null);
    document.cookie = sourceCookie(src, window.location.protocol === "https:");
  }, []);
  return <NextAuthSessionProvider>{children}</NextAuthSessionProvider>;
}
