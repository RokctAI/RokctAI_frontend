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

import React from "react";

import t from "@/app/lib/i18n";
import { storedMoment } from "@/app/lib/stored-time";
type Announcement = {
  name: string;
  subject: string;
  description: string;
  details?: string;
  creation: string;
};

export function AnnouncementCard({
  announcements,
}: {
  announcements: Announcement[];
}) {
  if (!announcements || announcements.length === 0) {
    return <div className="text-zinc-500 text-sm">{t("agent.no_new_announcements")}</div>;
  }

  return (
    <div className="bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-500/30 rounded-xl p-4 w-full max-w-sm">
      <div className="flex items-center gap-2 mb-3">
        <div className="bg-amber-500/20 p-1.5 rounded-full">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-amber-400"
          >
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" x2="12" y1="19" y2="22" />
            <line x1="8" x2="16" y1="22" y2="22" />
          </svg>
        </div>
        <h3 className="font-bold text-amber-200 text-sm">{t("agent.announcements")}</h3>
      </div>

      <div className="space-y-4">
        {announcements.map((item) => (
          <div
            key={item.name}
            className="relative pl-4 border-l-2 border-amber-500/30"
          >
            <div className="font-semibold text-white text-sm">
              {item.subject}
            </div>
            <div
              className="text-xs text-zinc-400 mt-1 line-clamp-2"
              dangerouslySetInnerHTML={{ __html: item.description || "" }}
            ></div>
            <div className="text-[10px] text-zinc-500 mt-1 uppercase tracking-wider">
              {storedMoment(item.creation).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
