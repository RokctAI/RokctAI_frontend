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

// Hidden email addresses (base_sdk 1.82.0). Ray 2026-12-23: "Hide emails everywhere then so all sites
// have it hidden to bots", "add it as rule in SDK ecosystem". Programs that collect addresses for spam
// read the pages a site sends and the scripts with them. So a public page never carries an address in one
// piece: it carries the name and the site apart, says "help at example.com", and the visitor's own browser
// puts the address together. This stops the simple programs, not one that runs a real browser.
//
// The rules, without React, so node tests them. The parts a page draws with:
//   <HiddenEmail name="help" site="example.com" />   one address (../hidden-email.client.tsx)
//   <EmailText text={words} />                       words that may hold addresses (../email-text.tsx)
//   <EmailHtml html={html} />                        HTML that may hold them (../email-text.tsx)
//   spokenEmails(words)                              a title, a description, an attribute

export interface EmailParts {
  /** Before the @. */
  name: string;
  /** After it. */
  site: string;
}

const NAME = "[A-Za-z0-9](?:[A-Za-z0-9._%+'-]*[A-Za-z0-9_])?";
const SITE = "(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\\.)+[A-Za-z]{2,}";
/** An @, also the way HTML may spell it. */
const AT = "(?:@|&#0*64;|&#[xX]0*40;|&commat;)";
const finder = () => new RegExp(`(?<![A-Za-z0-9._%+-])(${NAME})${AT}(${SITE})(?![A-Za-z0-9])`, "g");
const WHOLE = new RegExp(`^\\s*(${NAME})${AT}(${SITE})\\s*$`);

/** "help@example.com" -> its two parts; null when it is not one address. */
export function emailParts(address: string | null | undefined): EmailParts | null {
  const m = WHOLE.exec(address ?? "");
  return m ? { name: m[1], site: m[2] } : null;
}

/**
 * The address itself. Only for the browser, after the page is there: worked out when it is asked for, so
 * that the build can't write the finished address into a script.
 */
export function wholeEmail({ name, site }: EmailParts): string {
  return [name, site].join(decodeURIComponent("%40"));
}

/** What the page says until then, and where no scripts run: "help at example.com". */
export function spokenEmail({ name, site }: EmailParts, at = "at"): string {
  return `${name} ${at} ${site}`;
}

/** Words cut at their addresses: "Write to a@b.co." -> ["Write to ", {name, site}, "."]. */
export function cutAtEmails(text: string): (string | EmailParts)[] {
  const out: (string | EmailParts)[] = [];
  let from = 0;
  for (const m of text.matchAll(finder())) {
    if (m.index > from) out.push(text.slice(from, m.index));
    out.push({ name: m[1], site: m[2] });
    from = m.index + m[0].length;
  }
  if (from < text.length) out.push(text.slice(from));
  return out;
}

/** Words with every address spoken, for a place that takes no element. */
export function spokenEmails(text: string, at = "at"): string {
  return text.replace(finder(), (_, name: string, site: string) => spokenEmail({ name, site }, at));
}

const quoted = (s: string) => s.replace(/&(?!#?\w+;)/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The attributes that <EmailHtml> brings to life. */
function marks({ name, site }: EmailParts, more = "", words = false): string {
  return `data-mail-name="${quoted(name)}" data-mail-site="${quoted(site)}"${more ? ` data-mail-more="${quoted(more)}"` : ""}${words ? ' data-mail-words=""' : ""}`;
}

const MAILTO = new RegExp(`\\shref\\s*=\\s*(["'])\\s*mailto:(${NAME})(?:${AT}|%40)(${SITE})(\\?[^"']*)?\\s*\\1`, "i");
const ANY_MAILTO = /\shref\s*=\s*(["'])\s*mailto:[^"']*\1/i;

/**
 * HTML with every address taken apart. A mail link keeps its words ("Write to us") and gets its address in
 * the browser; an address in the text stays text, so nothing looks different.
 */
export function hideEmailsInHtml(html: string, at = "at"): string {
  return html
    .split(/(<[^>]*>)/)
    .map((piece) => {
      if (piece.startsWith("<")) {
        const m = MAILTO.exec(piece);
        piece = m ? piece.replace(MAILTO, () => ` ${marks({ name: m[2], site: m[3] }, m[4], true)}`) : piece.replace(ANY_MAILTO, "");
        // An address inside a web address keeps working; one in a picture's words or a title is spoken.
        const kept = piece.replace(/(\s(?:href|src)\s*=\s*)("[^"]*"|'[^']*')/gi, (_, key: string, value: string) =>
          key + value.replace(finder(), "$1%40$2"));
        return spokenEmails(kept, at);
      }
      return cutAtEmails(piece)
        .map((part) => (typeof part === "string" ? part : `<span ${marks(part)}>${spokenEmail(part, at)}</span>`))
        .join("");
    })
    .join("");
}
