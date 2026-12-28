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

/**
 * The moments the server stores (creation, modified, any "..._at"), read as
 * what they are (queue item 550; core standard 27).
 *
 * The server keeps them on its one clock, UTC, and mostly sends them without
 * saying so: "2026-12-22 08:00:00". `new Date(...)` takes that for the
 * reader's own time, two hours early in South Africa. A time that names its
 * zone ("Z", "+02:00") is taken at its word, and a day without a time stays
 * that day.
 *
 * Not for a time somebody typed or picked (a booking, a delivery date, a
 * birthday): that is already the time on the business's wall.
 */
export function storedMoment(value: unknown): Date {
  if (value instanceof Date) return value;
  if (value == null) return new Date(value as never);
  const text = String(value ?? "").trim();
  if (/^\d{4}-\d\d-\d\d$/.test(text)) return new Date(`${text}T00:00:00`);
  const time = text.replace(" ", "T");
  const zoned = !/T/.test(time) || /(?:Z|[+-]\d\d:?\d\d)$/i.test(time);
  return new Date(zoned ? time : `${time}Z`);
}
