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

// The share picture for one opportunity (agent_sdk 1.37.0): a 1080x1080 PNG
// in the app's "All done" share card look (share_card.dart): Sticks green,
// "Sticks" top left, the closing date in a white pill, what it is about as
// the headline, who issued it, usesticks.com, and the tender Stick. Also the
// page's Open Graph image, so a pasted link previews the same card.

import { readFile } from "node:fs/promises";

import { ImageResponse } from "next/og";

import { OpportunityPublicService } from "@/app/services/public/opportunities";
import { aboutOf, cardForSlug, isOpportunityKind } from "@/lib/agent-opportunity-cards";

export const revalidate = 3600;

const GREEN = "#3C9160";
const INK = "#1C1C1C";

export async function GET(_req: Request, { params }: { params: Promise<{ type: string; slug: string }> }) {
  const { type, slug } = await params;
  if (!isOpportunityKind(type)) return new Response("Not found", { status: 404 });
  const row = await OpportunityPublicService.bySlug(type, slug);
  const card = cardForSlug(type, slug, row);
  if (!card || !row) return new Response("Not found", { status: 404 });
  const { about, reference } = aboutOf(type, row);
  const pill = type === "equity" ? "Equity funder" : card.deadline ? `Closes ${card.deadline}` : type === "grants" ? "Grant" : "Tender";
  // Montserrat Black, the site's display face (OFL, OFL-Montserrat.txt beside it).
  const black = await readFile(new URL("./Montserrat-Black.ttf", import.meta.url));
  // The tender Stick (sticks-art LOOKS.tendersOfficer, drawn once to SVG): the
  // picture renderer cannot draw the React figure itself.
  const officer = await readFile(new URL("./tenders-officer.svg", import.meta.url));
  const figure = `data:image/svg+xml;base64,${officer.toString("base64")}`;
  // Ray 2026-12-08: the folder says what is shared (Tender, Grant or Funding).
  const folder = type === "tenders" ? "TENDER" : type === "grants" ? "GRANT" : "FUNDING";
  const size = about.length > 90 ? 56 : about.length > 50 ? 68 : 84;

  return new ImageResponse(
    (
      <div style={{ width: 1080, height: 1080, display: "flex", background: "#fff", padding: 0 }}>
        <div style={{ width: 1080, height: 1080, background: GREEN, borderRadius: 52, padding: 64, fontFamily: "Montserrat", display: "flex", flexDirection: "column", position: "relative", color: "#fff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 44, fontWeight: 900 }}>Sticks</div>
            <div style={{ display: "flex", background: "#fff", color: GREEN, borderRadius: 999, padding: "10px 28px", fontSize: 32, fontWeight: 900 }}>{pill}</div>
          </div>
          <div style={{ display: "flex", marginTop: 44, fontSize: size, fontWeight: 900, lineHeight: 1.05, maxWidth: 950 }}>{about}</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", maxWidth: 600 }}>
            <div style={{ fontSize: 44, fontWeight: 900 }}>{card.organization ?? ""}</div>
            {reference ? <div style={{ fontSize: 28, opacity: 0.9, marginTop: 6 }}>{reference}</div> : null}
            <div style={{ display: "flex", marginTop: 22 }}>
              <div style={{ background: INK, borderRadius: 999, padding: "10px 26px", fontSize: 30, fontWeight: 900 }}>usesticks.com/funding</div>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={figure} width={296} height={520} alt="" style={{ position: "absolute", right: 60, bottom: 40 }} />
          <div style={{ position: "absolute", left: 795, top: 810, width: 90, height: 40, display: "flex", alignItems: "center", justifyContent: "center", color: "#C0392B", fontSize: folder.length > 6 ? 15 : 17, transform: "rotate(-4deg)" }}>
            {folder}
          </div>
        </div>
      </div>
    ),
    { width: 1080, height: 1080, fonts: [{ name: "Montserrat", data: black, weight: 900, style: "normal" }] },
  );
}
