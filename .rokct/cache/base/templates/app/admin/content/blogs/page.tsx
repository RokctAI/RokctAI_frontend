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

import { format } from "date-fns";
import { RiCalendarLine } from "@remixicon/react";
import { useEffect, useState } from "react";

import { getBlogs } from "@/app/actions/base/admin/content";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import t from "@/app/lib/i18n";
import { storedMoment } from "@/app/lib/stored-time";
export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBlogs() {
      try {
        const data = await getBlogs();
        setBlogs(data);
      } catch (error) {
        console.error("Error fetching blogs:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchBlogs();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <span className="text-sm text-muted-foreground">Loading…</span>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <h1 className="text-3xl font-bold">{t("base.blogs")}</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {blogs.length === 0 ? (
          <div className="col-span-full text-center py-8 text-muted-foreground">
            {t("base.no_blogs_found")}
          </div>
        ) : (
          blogs.map((blog) => (
            <Card key={blog.name} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="line-clamp-2">{blog.title}</CardTitle>
                <div className="flex items-center text-sm text-muted-foreground mt-2">
                  <RiCalendarLine className="mr-2 size-4" />
                  {format(storedMoment(blog.published_on || blog.creation), "PPP")}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {blog.short_description}
                </p>
                <div className="mt-4 flex gap-2">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${blog.published ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}
                  >
                    {blog.published ? "Published" : "Draft"}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
