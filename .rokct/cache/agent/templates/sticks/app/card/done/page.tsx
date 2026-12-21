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

// Where PayFast sends the browser back after usesticks.com/card (the hub's return_url). The card is saved when
// PayFast's own notice reaches the hub, which can take a moment, so this page thanks and says what comes next.

import { SiteShell } from "@/components/custom/site-shell";
import { tx } from "@/app/lib/i18n/phrases";

export default function CardDonePage() {
  return (
    <SiteShell>
      <div className="sx-card-page">
        <p className="sx-auth-kicker">{tx("Your plan")}</p>
        <h1 className="sx-auth-h">{tx("Thanks, that's done")}</h1>
        <p className="sx-auth-sub">
          {tx("PayFast has your card. Your Sticks keep working, and the first charge comes on the day we showed you.")}
        </p>
      </div>
    </SiteShell>
  );
}
