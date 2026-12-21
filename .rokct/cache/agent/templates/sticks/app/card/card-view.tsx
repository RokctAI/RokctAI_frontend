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

// The words and the button of usesticks.com/card (see page.tsx). The button asks the hub for PayFast's checkout and
// posts its fields to PayFast, as the sign-up does for a paid plan (register-view.tsx).

"use client";

import { useState } from "react";

import { tx } from "@/app/lib/i18n/phrases";
import { fill } from "@/components/custom/landing/sticks-landing-config";

import { cardCheckout, type CardInfo } from "./card-actions";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2027-01-17" -> "17 Jan 2027". */
export function cardDay(iso: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? "");
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : (iso ?? "");
}

/** "R20 a month" from the hub's price, currency and cycle. */
export function cardPrice(price: string, currency: string, cycle: string): string {
  const n = Number(price);
  const money = Number.isFinite(n)
    ? new Intl.NumberFormat("en-ZA", { style: "currency", currency: currency || "ZAR", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n)
    : `${currency} ${price}`;
  return `${money} ${tx(cycle === "Yearly" ? "a year" : "a month")}`;
}

function post(url: string, fields: Record<string, string>) {
  const f = document.createElement("form");
  f.method = "POST";
  f.action = url;
  for (const [k, v] of Object.entries(fields)) {
    const i = document.createElement("input");
    i.type = "hidden";
    i.name = k;
    i.value = v;
    f.appendChild(i);
  }
  document.body.appendChild(f);
  f.submit();
}

export function CardView({ t, info }: { t: string; info: CardInfo }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!info.ok) {
    const [title, body] =
      info.reason === "saved"
        ? ["Your card is already saved", "There is nothing more to do. Your Sticks keep working."]
        : info.reason === "ended"
          ? ["This account is closed", "Sign up again on usesticks.com to start a new one."]
          : info.reason === "service_unavailable"
            ? ["We can't open this right now", "Please try the link again in a few minutes."]
            : ["This link no longer works", "It was used or replaced by a newer email. Use the newest email we sent you."];
    return (
      <div className="sx-card-page">
        <p className="sx-auth-kicker">{tx("Your plan")}</p>
        <h1 className="sx-auth-h">{tx(title)}</h1>
        <p className="sx-auth-sub">{tx(body)}</p>
      </div>
    );
  }

  const price = cardPrice(info.price, info.currency, info.cycle);
  const go = async () => {
    setBusy(true);
    setError("");
    const out = await cardCheckout(t);
    if (out.ok) {
      post(out.payment.url, out.payment.fields);
      return;
    }
    setBusy(false);
    setError(tx("We couldn't open the payment page. Please try again."));
  };

  return (
    <div className="sx-card-page">
      <p className="sx-auth-kicker">{info.business}</p>
      <h1 className="sx-auth-h">{tx(info.ended ? "Bring your Sticks back" : "Keep your Sticks")}</h1>
      <p className="sx-auth-sub">
        {info.ended
          ? fill(tx("Your free {plan} time ended on {day}. Save a card to carry on."), { plan: info.plan, day: cardDay(info.free_until) })
          : fill(tx("Your free {plan} time ends on {day}. Save a card to keep it."), { plan: info.plan, day: cardDay(info.free_until) })}
      </p>
      <dl className="sx-card-facts">
        <div>
          <dt>{tx("Today")}</dt>
          <dd>{tx("Nothing is charged")}</dd>
        </div>
        <div>
          <dt>{tx("First charge")}</dt>
          <dd>
            {price} · {cardDay(info.first_charge_on)}
          </dd>
        </div>
      </dl>
      <button className="sx-submit" type="button" onClick={go} disabled={busy}>
        {tx("Save my card")}
      </button>
      {error && (
        <p className="sx-error" role="alert">
          {error}
        </p>
      )}
      <p className="sx-card-note">{tx("Your card goes straight to PayFast, our payment company. We never see its number.")}</p>
    </div>
  );
}
