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

/*
 * A Stick offers help on an opportunity page (Ray 2026-12-08). It never shows
 * on load: it slides up once the visitor reaches the documents, or after 20
 * seconds of reading. Decline hides it for the rest of the visit. Accept goes
 * to sign-up (Ray 2026-12-08).
 */

import { useEffect, useState } from "react";

import { tx } from "@/app/lib/i18n/phrases";

import { STICKS_SIGN_UP } from "./sticks-landing-config";
import { StickHead } from "./sticks-art";

const SEEN = "sticks-funding-offer";

export function FundingOffer({ ask }: { ask: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SEEN) === "declined") return;
    const show = () => setOpen(true);
    const timer = window.setTimeout(show, 20000);
    const target = document.querySelector(".fund-docs, .fund-actions");
    const seen = target
      ? new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && show(), { threshold: 0.3 })
      : null;
    if (target && seen) seen.observe(target);
    return () => {
      window.clearTimeout(timer);
      seen?.disconnect();
    };
  }, []);

  if (!open) return null;
  return (
    <aside className="fund-offer" aria-label={tx("A Stick can help")}>
      <StickHead stick="naledi" size={48} mood="happy" />
      <div>
        <p className="fo-who">{tx("Naledi · a Stick")}</p>
        <p className="fo-ask">{tx(ask)}</p>
        <div className="fo-btns">
          <button
            type="button"
            className="btn btn-line btn-sm"
            onClick={() => {
              sessionStorage.setItem(SEEN, "declined");
              setOpen(false);
            }}
          >
            {tx("Decline")}
          </button>
          <a className="btn btn-ink btn-sm" href={STICKS_SIGN_UP}>{tx("Accept")}</a>
        </div>
      </div>
    </aside>
  );
}
