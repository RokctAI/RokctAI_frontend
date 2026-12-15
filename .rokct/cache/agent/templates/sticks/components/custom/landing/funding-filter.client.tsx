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

/* The /funding filter bar (Ray 2026-12-10): applying a filter updates the
 * page in place and keeps the scroll, instead of a full page load. Other
 * lists' filters stay as they are; this list goes back to its first page. */
import { useRouter } from "next/navigation";
import type { FormEvent, ReactNode } from "react";

export function FundingFilterForm({ kind, children }: { kind: string; children: ReactNode }) {
  const router = useRouter();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = new URLSearchParams(window.location.search);
    for (const key of [kind, `${kind}_q`, `${kind}_place`, `${kind}_type`]) q.delete(key);
    new FormData(e.currentTarget).forEach((v, k) => {
      if (typeof v === "string" && v.trim()) q.set(k, v.trim());
    });
    const qs = q.toString();
    router.push(`/funding${qs ? `?${qs}` : ""}#${kind}`, { scroll: false });
  };
  return (
    <form className="fund-filter" method="get" action={`/funding#${kind}`} onSubmit={submit}>
      {children}
    </form>
  );
}
