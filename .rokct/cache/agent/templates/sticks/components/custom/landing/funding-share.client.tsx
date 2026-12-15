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

// The share card for one opportunity (agent_sdk 1.37.0): the same green
// square as the app's "All done" card, drawn by /funding/<kind>/<slug>/card.
// Share opens the device's own share list with the picture and the page's
// address on usesticks.com together (Ray 2026-12-08; Share never names WhatsApp). Where a browser cannot share
// files, it shares the address; where it cannot share at all, it copies it.

import { RiShareLine } from "@remixicon/react";
import { useState } from "react";

import { tx } from "@/app/lib/i18n/phrases";

export function FundingShare({ card, page, title, compact = false }: { card: string; page: string; title: string; compact?: boolean }) {
  const [note, setNote] = useState<string | null>(null);

  async function share() {
    const url = new URL(page, window.location.origin).toString();
    try {
      const blob = await (await fetch(card)).blob();
      const file = new File([blob], "sticks-funding.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title, text: `${title}\n${url}`, url });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title, text: title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNote(tx("Link copied"));
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setNote(tx("Couldn't share. Try again."));
    }
  }

  return (
    <div className={compact ? "fund-sharebox compact" : "fund-sharebox"}>
      {compact ? null : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={card} alt={title} width={1080} height={1080} loading="lazy" />
      )}
      <button type="button" className="btn btn-ink" onClick={share} style={{ justifyContent: "center" }}>
        <RiShareLine aria-hidden="true" /> {tx("Share")}
      </button>
      {note ? <p role="status">{note}</p> : null}
    </div>
  );
}
