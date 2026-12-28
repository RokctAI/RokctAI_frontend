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

// Words and HTML that may hold email addresses, for a public page (base_sdk 1.82.0; why:
// ./landing/hidden-email.ts): a legal text, a blog post, a tender's contact. Draw them from a server
// component, so that the words themselves are not sent to the browser a second time with the address in them.

import React from "react";

import { HiddenEmail, HiddenEmailHtml } from "@/components/custom/hidden-email.client";
import { cutAtEmails, hideEmailsInHtml } from "@/components/custom/landing/hidden-email";
import { tx } from "@/app/lib/i18n/phrases";

/** The words, each address in them hidden. `link={false}` where they stand inside a link already. */
export function EmailText({ text, link = true, className }: { text: string; link?: boolean; className?: string }) {
  return (
    <>
      {cutAtEmails(text).map((part, i) =>
        typeof part === "string" ? (
          <React.Fragment key={i}>{part}</React.Fragment>
        ) : (
          <HiddenEmail key={i} name={part.name} site={part.site} link={link} className={className} />
        ),
      )}
    </>
  );
}

/** Clean HTML (the caller has cleaned it), each address in it hidden. */
export function EmailHtml({ html, className }: { html: string; className?: string }) {
  return <HiddenEmailHtml html={hideEmailsInHtml(html, tx("at"))} className={className} />;
}
