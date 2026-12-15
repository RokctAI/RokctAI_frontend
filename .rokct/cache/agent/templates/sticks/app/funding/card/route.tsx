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


/* The /funding hero's share picture (Ray 2026-12-08): the totals and the
 * hero line, so the share shows how much is open right now. */
import { readFile } from "node:fs/promises";

import { ImageResponse } from "next/og";

import { OpportunityPublicService } from "@/app/services/public/opportunities";
import { OPPORTUNITY_KINDS, openSummaries, summariesFromRows } from "@/lib/agent-opportunity-cards";

export const revalidate = 3600;

const GREEN = "#3C9160";
const INK = "#1C1C1C";
const LABEL = { tenders: "Tenders", grants: "Grants", equity: "Equity funders" } as const;

export async function GET() {
  const counts = await Promise.all(
    (["tenders", "grants", "equity"] as const).filter((k) => OPPORTUNITY_KINDS.includes(k)).map(async (kind) => ({
      kind,
      n: openSummaries(summariesFromRows(kind, await OpportunityPublicService.rows(kind))).length,
    })),
  );
  const total = counts.reduce((a, c) => a + c.n, 0);
  const black = await readFile(new URL("../[type]/[slug]/card/Montserrat-Black.ttf", import.meta.url));
  const fmt = (n: number) => n.toLocaleString("en-ZA").replace(/ /g, " ");

  return new ImageResponse(
    (
      <div style={{ width: 1080, height: 1080, display: "flex", background: "#fff" }}>
        <div style={{ width: 1080, height: 1080, background: GREEN, borderRadius: 52, padding: 72, fontFamily: "Montserrat", display: "flex", flexDirection: "column", color: "#fff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 44, fontWeight: 900 }}>Sticks</div>
            <div style={{ display: "flex", background: INK, borderRadius: 999, padding: "12px 28px", fontSize: 28, fontWeight: 900 }}>usesticks.com/funding</div>
          </div>
          <div style={{ display: "flex", marginTop: 72, fontSize: 210, fontWeight: 900, lineHeight: 1 }}>{fmt(total)}</div>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 900, lineHeight: 1.05, marginTop: 12 }}>open right now.</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 44, fontWeight: 900, lineHeight: 1.25, marginTop: 40, color: INK }}>
            <div style={{ display: "flex" }}>Free to browse.</div>
            <div style={{ display: "flex" }}>
              Check back every day, or&nbsp;<span style={{ display: "flex", borderBottom: "8px solid #D7261E", paddingBottom: 2 }}>don&apos;t.</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 20, marginTop: "auto" }}>
            {counts.map((c) => (
              <div key={c.kind} style={{ flex: 1, display: "flex", flexDirection: "column", background: "#fff", color: INK, borderRadius: 28, padding: "26px 28px" }}>
                <div style={{ display: "flex", fontSize: 60, fontWeight: 900, lineHeight: 1 }}>{fmt(c.n)}</div>
                <div style={{ display: "flex", fontSize: 26, fontWeight: 900, marginTop: 10, color: GREEN }}>{LABEL[c.kind]}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { width: 1080, height: 1080, fonts: [{ name: "Montserrat", data: black, weight: 900, style: "normal" }] },
  );
}
