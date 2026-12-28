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

// One email address on a public page (base_sdk 1.82.0; why: ./landing/hidden-email.ts). The page and its
// scripts carry the two parts; here, in the visitor's browser, they become the address, as a plain link
// that opens a mail and that a screen reader reads. Where no scripts run it says "help at example.com".
//
// Write the two parts in the code, never the whole address: <HiddenEmail name="help" site="example.com" />.

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";

import { spokenEmail, wholeEmail } from "@/components/custom/landing/hidden-email";
import { tx } from "@/app/lib/i18n/phrases";

const never = () => () => {};

export interface HiddenEmailProps {
  name: string;
  site: string;
  /** False draws the address as text: inside another link, in a picture of an app, a sign-in to type over. */
  link?: boolean;
  /** What a mail link starts with, as in "?subject=Hello". */
  more?: string;
  className?: string;
  /** Other words for the link ("Write to us"); the address when there are none. */
  children?: ReactNode;
}

/** The whole address in the browser, "" on the server and in the page's first HTML. */
export function useHiddenEmail(name: string, site: string): string {
  return useSyncExternalStore(never, () => wholeEmail({ name, site }), () => "");
}

export function HiddenEmail({ name, site, link = true, more = "", className, children }: HiddenEmailProps) {
  const mail = useHiddenEmail(name, site);
  const words = children ?? (mail || spokenEmail({ name, site }, tx("at")));
  if (!link) return className ? <span className={className}>{words}</span> : <>{words}</>;
  return (
    <a className={className} href={mail ? `mailto:${mail}${more}` : undefined}>
      {words}
    </a>
  );
}

/** Brings the addresses in <EmailHtml>'s HTML to life. */
export function HiddenEmailHtml({ html, className }: { html: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelectorAll<HTMLElement>("[data-mail-name]").forEach((e) => {
      const mail = wholeEmail({ name: e.dataset.mailName ?? "", site: e.dataset.mailSite ?? "" });
      if (e.tagName === "A") e.setAttribute("href", `mailto:${mail}${e.dataset.mailMore ?? ""}`);
      if (e.dataset.mailWords === undefined) e.textContent = mail;
    });
  }, [html]);
  return <div ref={box} className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
