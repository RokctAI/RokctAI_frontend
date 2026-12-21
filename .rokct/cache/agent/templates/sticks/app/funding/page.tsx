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

// usesticks.com/funding, the default view (agent_sdk 1.46.0): every list at
// its first six, no filter. It reads no address, so it is built once and
// served from Next's cache for an hour (force-static: the root layout's
// language cookie reads as empty here, so this page is the English one).
// Filtered, "Show more" and Afrikaans visits go to ./filtered/page.tsx
// through the host's rewrite. The lists are drawn by funding-list.tsx.

import type { Metadata } from "next";

import { FundingList } from "@/components/custom/landing/funding-list";

export const dynamic = "force-static";
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Funding: open tenders, grants and equity funders | Sticks",
  description: "Every open tender, grant and equity funder in one place. Free to browse.",
};

export default function FundingPage() {
  return <FundingList params={{}} />;
}
