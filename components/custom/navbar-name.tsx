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

import { usePathname } from "next/navigation";

import { PANEL_COMPANY, isPanelPath } from "@/app/handson/panel-name";
import { BrandLogo } from "./brand-logo";
import { Branding } from "./branding";

/** The header's name: the control panel's own on its pages, the site's logo and name everywhere else. */
export function NavbarName() {
  if (isPanelPath(usePathname())) {
    return (
      <span className="text-lg font-bold leading-none tracking-tight text-foreground md:text-2xl">
        {PANEL_COMPANY}
      </span>
    );
  }
  return (
    <>
      <BrandLogo width={24} height={24} />
      <Branding showBadge={true} />
    </>
  );
}
