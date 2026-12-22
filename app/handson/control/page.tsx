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
import {
  RiArrowRightLine,
  RiBugLine,
  RiServerLine,
  RiToggleLine,
} from "@remixicon/react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PANEL_COMPANY } from "@/app/handson/panel-name";
import React from "react";

// The pages of control-menu.ts, Dashboard left out: each one's data comes from
// the hub's own cmds, so no card opens an empty page.
const modules = [
  {
    title: "Fleet",
    description: "Your servers, whether they're running and up to date.",
    href: "/handson/control/fleet",
    icon: RiServerLine,
    color: "text-emerald-500",
  },
  {
    title: "Feature switches",
    description: "What each plan and each business can use.",
    href: "/handson/control/feature-switches",
    icon: RiToggleLine,
    color: "text-blue-500",
  },
  {
    title: "Errors",
    description: "Every business's errors, and how often each one happens.",
    href: "/handson/control/errors",
    icon: RiBugLine,
    color: "text-red-500",
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold italic">
          {PANEL_COMPANY} Admin
        </h1>
        <p className="text-muted-foreground">
          Manage your control site configurations and modules.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => (
          <Link key={module.href} href={module.href}>
            <Card className="h-full transition-all hover:shadow-md hover:border-primary/50 cursor-pointer group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-medium">
                  {module.title}
                </CardTitle>
                <module.icon className={`h-5 w-5 ${module.color}`} />
              </CardHeader>
              <CardContent>
                <CardDescription className="mb-4">
                  {module.description}
                </CardDescription>
                <div className="flex items-center text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  Access Module <RiArrowRightLine className="ml-1 h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
