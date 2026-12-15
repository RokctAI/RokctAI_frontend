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

// usesticks.com/blog/<slug> (agent_sdk 1.42.0, Ray 2026-12-12): one post.
// An unknown slug goes back to /blog.

import type { Metadata } from "next";
import { redirect } from "next/navigation";

import "@/components/custom/landing/blog.css";
import { FundingFrame } from "@/components/custom/landing/funding";
import { BlogBody, blogDate } from "@/components/custom/landing/blog-body";
import { loadPost } from "@/components/custom/landing/blog.server";
import { tx } from "@/app/lib/i18n/phrases";

export const revalidate = 3600;

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const post = await loadPost((await params).slug);
  if (!post) return { title: "Blog | Sticks" };
  return {
    title: `${post.title} | Sticks`,
    description: post.summary || undefined,
    openGraph: { type: "article", title: post.title, description: post.summary || undefined, ...(post.shareImage ? { images: [post.shareImage] } : {}) },
    ...(post.shareImage ? { twitter: { card: "summary_large_image", images: [post.shareImage] } } : {}),
  };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const post = await loadPost((await params).slug);
  if (!post) redirect("/blog");
  return (
    <FundingFrame>
      <article className="frame t-paper blog-post" aria-labelledby="post-h">
        <div className="wrap">
          <a className="fund-back" href="/blog">← {tx("Blog")}</a>
          <h1 id="post-h">{post.title}</h1>
          <p className="blog-meta">{[post.date ? blogDate(post.date) : "", post.author].filter(Boolean).join(" · ")}</p>
          {post.image ? <img className="blog-hero-img" src={post.image} alt="" /> : null}
          <BlogBody html={post.html} />
        </div>
      </article>
    </FundingFrame>
  );
}
