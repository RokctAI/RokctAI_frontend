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

// usesticks.com/blog (agent_sdk 1.42.0, Ray 2026-12-12): every published
// post, newest first, inside the site's own header and footer. Posts come
// from the hub's blog SDK (see blog.server.ts).

import type { Metadata } from "next";

import "@/components/custom/landing/blog.css";
import { FundingFrame } from "@/components/custom/landing/funding";
import { blogDate } from "@/components/custom/landing/blog-body";
import { loadPosts } from "@/components/custom/landing/blog.server";
import { tx } from "@/app/lib/i18n/phrases";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Blog | Sticks",
  description: "How Sticks are built, and what they do all day.",
};

export default async function BlogPage() {
  const posts = await loadPosts();
  return (
    <FundingFrame>
      <section className="frame t-paper hero" aria-labelledby="blog-h">
        <div className="wrap">
          <h1 id="blog-h">{tx("Blog")}</h1>
          <p className="lede">{tx("How Sticks are built, and what they do all day.")}</p>
          {posts.length === 0 ? (
            <p className="blog-empty">{tx("The first post is on its way.")}</p>
          ) : (
            <ul className="blog-list">
              {posts.map((p) => (
                <li key={p.slug}>
                  <a className="match blog-card" href={`/blog/${p.slug}`}>
                    {p.image ? <img className="blog-cover" src={p.image} alt="" loading="lazy" /> : null}
                    {p.date ? <span className="kind">{blogDate(p.date)}</span> : null}
                    <b>{p.title}</b>
                    {p.summary ? <span className="blog-sum">{p.summary}</span> : null}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </FundingFrame>
  );
}
