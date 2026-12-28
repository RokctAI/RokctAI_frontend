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

// How the signed-in home writes amounts, days and times. Run by test_sticks_panel.py.
// How the pages for work done by hand write money and days. Run by test_sticks_panel.py.

import assert from "node:assert/strict";
import { test } from "node:test";

import { cash, daysOn, howMany, lineTotal, typed } from "./amounts.ts";
import { clockOf, placeOf } from "./place.ts";

test("a document's amount has its cents", () => {
  assert.equal(cash(1290, "ZAR"), "R1,290.00");
  assert.equal(cash(-4.5, "USD"), "-$4.50");
  assert.equal(cash(1250, "BWP"), "BWP 1,250.00");
});

test("an amount is read the way people type it", () => {
  for (const text of ["1290.50", "1 290,50", "R1,290.50", "1.290,5"]) assert.equal(typed(text), 1290.5, text);
  assert.equal(typed("12,000"), 12000);
  assert.equal(typed("49,90"), 49.9);
  assert.ok(Number.isNaN(typed("ten")));
  assert.ok(Number.isNaN(typed("")));
});

test("a line's amount is 0 while it is typed, and to the cent after that", () => {
  assert.equal(lineTotal("3", "19.99"), 59.97);
  assert.equal(lineTotal("1,5", "100"), 150);
  assert.equal(lineTotal("", "100"), 0);
  assert.ok(Number.isNaN(howMany("two")));
});

test("days on goes over the end of a month and a year", () => {
  assert.equal(daysOn("2026-12-23", 30), "2027-01-22");
  assert.equal(daysOn("2028-02-28", 1), "2028-02-29");
});

test("an address asks for a list, a new record, one record or a change to it", () => {
  assert.deepEqual(placeOf(undefined), { page: "list" });
  assert.deepEqual(placeOf(["new"]), { page: "new" });
  assert.deepEqual(placeOf(["Tariq%27s%20Corner"]), { page: "record", name: "Tariq's Corner" });
  assert.deepEqual(placeOf(["INV-1", "edit"]), { page: "edit", name: "INV-1" });
  assert.equal(placeOf(["INV-1", "print"]), null);
  assert.equal(placeOf(["INV-1", "edit", "more"]), null);
});

test("a moment gives its time, and a day gives none", () => {
  assert.equal(clockOf("2026-12-23T09:12:00"), "09:12");
  assert.equal(clockOf("2026-12-23 15:30:00.123"), "15:30");
  assert.equal(clockOf("2026-12-23"), "");
  assert.equal(clockOf(null), "");
});
