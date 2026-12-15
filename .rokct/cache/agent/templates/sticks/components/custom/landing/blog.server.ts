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

// usesticks.com/blog (agent_sdk 1.43.0, Ray 2026-12-13: "use the blog SDK").
// Posts are base's Blog doctype on the hub, read through the blog SDK's guest
// cmds (api.blog.get_blogs, api.blog.get_blog_details; core base/pulsar
// cmds.py). A post is published when it is active and its published_at has
// passed; the hub decides that. The hub admin writes posts (title, short
// description, cover image, the body as the Text Editor's HTML). Reads are
// cached for an hour and never throw: a failed read is an empty list or null.

import "server-only";

import { platformCall } from "@/app/services/base/platform-gateway";

const HOUR = 3600;

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  summary: string;
  author: string;
  /** Cover picture URL, or "". */
  image: string;
  /** Link-preview picture (og:image): the Blog's share_img, else the cover. */
  shareImage: string;
  /** The Text Editor's HTML (only on a single post). */
  html: string;
}

function hubOrigin(): string {
  const raw = process.env.ROKCT_BASE_URL || process.env.NEXT_PUBLIC_ROKCT_BASE_URL || "";
  try {
    return raw ? new URL(raw).origin : "";
  } catch {
    return "";
  }
}

/** A hub file path ("/files/x.png") made absolute; a full https link kept. */
function imageUrl(v: unknown): string {
  const s = typeof v === "string" ? v.trim() : "";
  if (/^https:\/\//i.test(s)) return s;
  return s.startsWith("/") && hubOrigin() ? hubOrigin() + s : "";
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

function toPost(r: Record<string, unknown>): BlogPost {
  return {
    slug: str(r.name),
    title: str(r.title),
    date: str(r.published_at).slice(0, 10),
    summary: str(r.short_description),
    author: str(r.author),
    image: imageUrl(r.img),
    shareImage: imageUrl(r.share_img) || imageUrl(r.img),
    html: str(r.description),
  };
}

async function call(cmd: string, payload: Record<string, unknown>): Promise<unknown> {
  try {
    const out = await platformCall<unknown>(cmd, payload, { requireAuth: false, fetchOptions: { next: { revalidate: HOUR } } });
    const m = (out as { message?: unknown } | null)?.message ?? out;
    return (m as { data?: unknown } | null)?.data;
  } catch {
    return undefined;
  }
}

/** Every published post, newest first. */
export async function loadPosts(): Promise<BlogPost[]> {
  const rows = await call("api.blog.get_blogs", { type: "blog", limit: 100, start: 0 });
  return Array.isArray(rows) ? rows.map(toPost).filter((p) => p.slug && p.title) : [];
}

/** One published post by its name on the hub, or null. */
export async function loadPost(slug: string): Promise<BlogPost | null> {
  if (!/^[\w-]{1,140}$/.test(slug)) return null;
  const row = await call("api.blog.get_blog_details", { name: slug });
  return row && typeof row === "object" ? toPost(row as Record<string, unknown>) : null;
}
