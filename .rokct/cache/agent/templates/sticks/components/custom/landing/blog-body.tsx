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

// The body of a usesticks.com/blog post (agent_sdk 1.43.0): the hub's Text
// Editor HTML, cleaned to a small allow-list (text, headings, lists, quotes,
// code, links, images) before it is drawn. Scripts, styles, frames, event
// handlers and javascript: links never reach the page.

const ALLOWED = new Set(["p", "br", "h1", "h2", "h3", "h4", "ul", "ol", "li", "blockquote", "pre", "code", "strong", "b", "em", "i", "u", "s", "a", "img", "hr", "span", "div", "figure", "figcaption"]);
const SAFE_URL = /^(https?:\/\/|\/|#|mailto:)/i;

export function cleanHtml(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|embed|noscript|template)[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (tag, name: string, attrs: string) => {
      const n = name.toLowerCase();
      if (!ALLOWED.has(n)) return "";
      if (tag.startsWith("</")) return `</${n === "h1" ? "h2" : n}>`;
      const keep: string[] = [];
      for (const m of attrs.matchAll(/([a-zA-Z-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) {
        const key = m[1].toLowerCase();
        const val = (m[3] ?? m[4] ?? "").replace(/"/g, "&quot;");
        if ((key === "href" || key === "src") && SAFE_URL.test(val.trim())) keep.push(`${key}="${val}"`);
        else if (key === "alt" || key === "title") keep.push(`${key}="${val}"`);
      }
      if (n === "a" && keep.some((k) => /^href="https?:/i.test(k))) keep.push('rel="noopener"', 'target="_blank"');
      if (n === "img") keep.push('loading="lazy"');
      // The page title is the h1, so a post's h1 becomes h2.
      return `<${n === "h1" ? "h2" : n}${keep.length ? " " + keep.join(" ") : ""}>`;
    });
}

export function BlogBody({ html }: { html: string }) {
  return <div className="blog-body" dangerouslySetInnerHTML={{ __html: cleanHtml(html) }} />;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-12-12" -> "12 December 2026". */
export function blogDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : iso;
}
