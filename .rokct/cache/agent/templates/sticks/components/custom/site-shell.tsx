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

// The usesticks.com frame for auth_sdk's pages (login, register,
// forgot-password; queue item 54, renders approved by Ray 2026-12-14).
// auth_sdk >= 1.12.0 wraps those pages in SiteShell from this path; the
// Sticks block installs this copy over its default. The Sticks header and
// look (.stx, sticks-landing.css and its faces) around one centred column
// on the plain page (no card), as the approved renders draw it,
// light and dark through the landing's own tokens. Downloads link to the
// shell's /download/<platform> route, which finds the newest release itself.
// Presentation only: auth_sdk's views, actions and fields are untouched.

"use client";

import type { ReactNode } from "react";

import "@/components/custom/landing/sticks-landing.css";
import "@/components/custom/sticks-auth.css";

import { SticksHeader } from "@/components/custom/landing/sticks-landing.client";
import { sticksFontClassName } from "@/components/custom/landing/sticks-fonts";

export interface SiteShellProps {
  children: ReactNode;
  /** Header "Log in" handler from the auth page; the Sticks header links instead. */
  openLoginPopup?: () => void;
  /** Header "Sign up" handler from the auth page; the Sticks header links instead. */
  openSignupPopup?: () => void;
}

const LINKS = { android: "/download/android", windows: "/download/windows", chrome: "/download/chrome" };

export function SiteShell({ children }: SiteShellProps) {
  return (
    <div className={`stx sx-auth ${sticksFontClassName}`}>
      <SticksHeader links={LINKS} />
      <main id="top" className="sx-auth-main">
        <div className="sx-auth-col">{children}</div>
      </main>
    </div>
  );
}

/** The mark above the auth card: the Sticks icon. */
export function SiteShellLogo({ size = 56 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/sticks-icon.svg" width={size} height={size} alt="" className="sx-auth-mark" />;
}
