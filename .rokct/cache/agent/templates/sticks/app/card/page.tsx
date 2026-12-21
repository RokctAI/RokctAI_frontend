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

// usesticks.com/card?t=...: where a coupon owner who saved no card adds one before (or after) the free time ends. The
// hub's reminder email links here 3 days before the end and on the last day. One button sends them to PayFast's own
// checkout: nothing is charged now, the first charge is the day after the free time. Client half: card-view.tsx.

import { SiteShell } from "@/components/custom/site-shell";

import { cardInfo } from "./card-actions";
import { CardView } from "./card-view";

export const dynamic = "force-dynamic";

export default async function CardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).t;
  const t = (Array.isArray(raw) ? raw[0] : raw) ?? "";
  const info = await cardInfo(t);
  return (
    <SiteShell>
      <CardView t={t} info={info} />
    </SiteShell>
  );
}
