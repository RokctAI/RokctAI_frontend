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

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { RiBox3Line } from "@remixicon/react";

interface MenuItem {
  title: string;
  href: string;
  /** A drawn icon: the server layout can't pass a component. */
  icon: ReactNode;
}

// Entries below are appended by the Rokct SDK installer
// (sdk_installer_base.py update_integrations()). Each installed SDK's
// manifest declares a `{ href, label }` line that is inserted on a new
// line immediately after the marker comment. Do not remove or reformat
// the marker on the next line inside the array.
const sdkNavItems: { href: string; label: string }[] = [
  // @rokct-sdk-nav-start
  { href: "/handson/all/accounting/accounts", label: "Accounting" },
  { href: "/handson/all/hrms/personnel", label: "HRMS" },
  { href: "/handson/all/hrms/me/attendance", label: "My Attendance" },
  { href: "/handson/all/hrms/me/expenses", label: "My Expenses" },
  { href: "/handson/all/hrms/me/leave", label: "My Leave" },
  { href: "/handson/all/hrms/me/payroll", label: "My Payroll" },
  { href: "/handson/all/hrms/me/performance", label: "My Performance" },
  { href: "/handson/all/hrms/me/employees", label: "My Team" },
  { href: "/handson/all/crm/dashboard", label: "CRM" },
  { href: "/handson/all/projects", label: "Projects" },
  { href: "/handson/all/projects/strategy", label: "Strategy" },
  { href: "/handson/all/workspace", label: "Workspace" },
  { href: "/handson/all/agent", label: "Memory" },
  // @rokct-sdk-nav-end
];

export function HandsOnSidebarClient({
  items,
  mobile = false,
  sdkItems = true,
}: {
  items: MenuItem[];
  /** Whether the installed SDKs' own pages (sdkNavItems) are listed too. */
  sdkItems?: boolean;
  mobile?: boolean;
}) {
  const pathname = usePathname();

  // SDK-injected entries, skipping any route the host already renders.
  const injectedItems = sdkNavItems.filter(
    (sdkItem) =>
      sdkItems && !items.some((item) => item.href === sdkItem.href),
  );

  const linkClassName = (href: string) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
      pathname === href ||
      (href !== "/handson/control" && pathname.startsWith(`${href}/`))
        ? "bg-muted text-primary"
        : "text-muted-foreground"
    } ${mobile ? "px-2.5 gap-4 text-foreground" : ""}`;

  return (
    <>
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={linkClassName(item.href)}
        >
          {item.icon}
          {item.title}
        </Link>
      ))}
      {injectedItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={linkClassName(item.href)}
        >
          <RiBox3Line className={`h-4 w-4 ${mobile ? "h-5 w-5" : ""}`} />
          {item.label}
        </Link>
      ))}
    </>
  );
}
