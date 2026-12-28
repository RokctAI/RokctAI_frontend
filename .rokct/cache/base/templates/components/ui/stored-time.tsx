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

import { useEffect, useState } from "react";

import { storedMoment } from "@/app/lib/stored-time";

/**
 * A moment the server stored, for a page the website's own server draws. That
 * server doesn't know the reader's clock, so it writes the day only and the
 * browser puts the reader's date and time in its place. `day` leaves the time
 * out. A page that already runs in the browser formats `storedMoment(...)`
 * itself.
 */
export function StoredTime({ value, day = false }: { value?: string | null; day?: boolean }) {
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    const at = storedMoment(value);
    if (Number.isNaN(at.getTime())) setShown(value ?? "");
    else setShown(day ? at.toLocaleDateString() : at.toLocaleString());
  }, [value, day]);
  return <time dateTime={value ?? undefined}>{shown ?? (value ?? "").slice(0, 10)}</time>;
}
