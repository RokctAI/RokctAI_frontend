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

// usesticks.com/funding with a filter, "Show more" or another language
// (agent_sdk 1.46.0). The host's next.config.mjs rewrites /funding here when
// the address has a list param (tenders, grants_q, equity_place ...) or the
// rk-lang cookie is not English, so the browser keeps the /funding address.
// It renders on each hit; the feed itself stays cached for an hour.

import type { Metadata } from "next";

import { FundingList, type FundingParams } from "@/components/custom/landing/funding-list";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Funding: open tenders, grants and equity funders | Sticks",
  description: "Every open tender, grant and equity funder in one place. Free to browse.",
};

export default async function FundingFilteredPage({ searchParams }: { searchParams: Promise<FundingParams> }) {
  return <FundingList params={await searchParams} />;
}
