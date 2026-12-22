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

import Link from "next/link";
import { LEGAL_COMPANY_NAME } from "@/app/config/platform";
import { listPublicTerms } from "@/app/actions/base/legal";
import t from "@/app/lib/i18n";
import { NetworkStrip } from "@/components/custom/network-strip";
import { FooterChromeRow } from "@/components/custom/footer-chrome";
import type { FooterChromeConfig } from "@/components/custom/landing/footer-chrome-config";
import { legalFooterLinks } from "@/components/custom/landing/legal-links";

// rokct.ai's footer, in the redesign Ray approved on 2026-11-01: the yellow
// R tile and the ROKCT wordmark with the one line, a Company column with the
// page's own sections and the team, and base_sdk's footer chrome row (the
// site credit and the Legal group, from data/legal/ when a page is there).
// The site has no backend, so nothing here is asked of one.
const FOOTER_CHROME: FooterChromeConfig = {
  siteName: "ROKCT",
  copyrightHolder: LEGAL_COMPANY_NAME,
};

/** The landing's sections (agent_sdk's corporate page), in its order. */
const SECTIONS = ["divisions", "platform", "products", "investors"] as const;

/** The R of rokct.ai's mark (public/images/logo.svg without the registered sign). */
const R_PATH =
  "M818 10c17,0 34,1 50,1l779 317c45,57 80,120 105,188l-62 706c-2,4 -4,7 -7,11 -73,111 -175,198 -306,260l257 375 -27 306 -418 0 -393 -575 -244 0 139 -1589 127 0zm-532 2164l-277 0 0 -2164 467 0 -190 2164z";

const LINK =
  "text-[14.5px] text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-950 dark:hover:text-white";
const HEADING =
  "mb-3.5 font-mono text-[11.5px] font-medium uppercase tracking-[0.08em] text-zinc-500";

export async function Footer() {
  const footerChrome: FooterChromeConfig = {
    ...FOOTER_CHROME,
    links: legalFooterLinks(await listPublicTerms(), t("footer.legal")),
  };

  return (
    <footer className="border-t border-zinc-200 bg-white pb-10 pt-14 text-zinc-600 dark:border-zinc-800 dark:bg-[hsl(240_10%_3.9%)] dark:text-zinc-400">
      <div className="mx-auto max-w-[1280px] px-[clamp(16px,4vw,56px)]">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-[3.6fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[22px] font-extrabold tracking-[0.06em] text-zinc-950 dark:text-white"
            >
              <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-primary">
                <svg
                  viewBox="0 0 1760 2184"
                  aria-hidden="true"
                  className="h-[19px] w-[15px] fill-black"
                >
                  <path d={R_PATH} />
                </svg>
              </span>
              ROKCT
            </Link>
            <p className="mt-3.5 max-w-[34ch] text-[14.5px] text-zinc-500">
              {t("footer.tagline")}
            </p>
          </div>
          <div>
            <h4 className={HEADING}>{t("footer.company")}</h4>
            <ul className="grid gap-2.5">
              {SECTIONS.map((section) => (
                <li key={section}>
                  <Link href={`/landing#${section}`} className={LINK}>
                    {t(`agent.corp_${section}`)}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/team" className={LINK}>
                  {t("footer.team")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* The Rokct network (base_sdk network strip, footer placement):
            agent_sdk 1.24.0 turns it off on rokct.ai, so it draws nothing. */}
        <NetworkStrip surface="footer" />

        {/* Footer Bottom: the site credit and the Legal group - base's footer chrome row. */}
        <FooterChromeRow
          config={footerChrome}
          networkStrip={false}
          className="mt-12 border-t border-zinc-200 pt-6 text-[13px] dark:border-zinc-800 [&_[data-site-credit-maker]_[role=img]]:text-red-500"
        />
      </div>
    </footer>
  );
}
