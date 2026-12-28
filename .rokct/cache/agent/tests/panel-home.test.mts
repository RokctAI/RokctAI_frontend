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

import assert from "node:assert/strict";
import { test } from "node:test";

import { askedAt, dayInYear, dayMonth, greetingAt, jobOf, money, monthName, monthOfSales, plainDays } from "./home-format.ts";

test("amounts are whole, with cents only for small ones", () => {
  assert.equal(money(53200, "ZAR"), "R53,200");
  assert.equal(money(12650.4, "ZAR"), "R12,650");
  assert.equal(money(4.5, "USD"), "$4.50");
  assert.equal(money(0, "ZAR"), "R0");
  assert.equal(money(-120, "USD"), "-$120");
  assert.equal(money(1250, "BWP"), "BWP 1,250");
});

test("days and months are short, in the person's language", () => {
  assert.equal(dayMonth("2026-12-18"), "18 Dec");
  assert.equal(dayMonth("2026-12-01", "af"), "1 Des");
  assert.equal(monthName("2026-05"), "May");
});

test("a question from today, yesterday or before, by South African time", () => {
  const now = new Date("2026-12-21T22:30:00Z"); // 00:30 on the 22nd
  assert.deepEqual(askedAt("2026-12-21T22:05:00Z", now), { time: "00:05", day: "today" });
  assert.deepEqual(askedAt("2026-12-21T12:20:00Z", now), { time: "14:20", day: "yesterday" });
  assert.deepEqual(askedAt("2026-12-18T07:40:00Z", now), { time: "09:40", day: "18 Dec" });
});

test("a date in a Stick's words is written out, a reference is left alone", () => {
  const now = new Date("2026-12-23T10:00:00Z");
  assert.equal(dayInYear("2026-12-30", now), "30 Dec");
  assert.equal(plainDays("It closes on 2027-01-08. Shall I take it on?", now), "It closes on 8 Jan 2027. Shall I take it on?");
  assert.equal(plainDays("See RFQ-2026-12-10 and 2026-12-10/7.", now), "See RFQ-2026-12-10 and 2026-12-10/7.");
});

test("a job is shown without the pronouns", () => {
  assert.equal(jobOf("Sales (He/him)"), "Sales");
  assert.equal(jobOf("Reliability engineer"), "Reliability engineer");
});

test("a business's month is an amount, and its line starts on the first day", () => {
  // The answer of pay erp/pulsar/cmds.py home_sales: `month` is the total, never a date.
  const answer = (month: number) => ({ currency: "ZAR", month, days: [{ date: "2026-12-01", total: 1000 }, { date: "2026-12-02", total: month - 1000 }], owed: 0, late: 0 });
  assert.deepEqual(monthOfSales(answer(174045.77)), { value: "R174,046", points: [1000, 173045.77], from: "1 Dec" });
  for (const total of [0, 1400.5, 45012, 174045.77, -300]) assert.equal(monthOfSales(answer(total)).from, "1 Dec");
});

test("the greeting goes by the clock in South Africa", () => {
  assert.equal(greetingAt(new Date("2026-12-24T09:59:00Z")), "Good morning");
  assert.equal(greetingAt(new Date("2026-12-24T10:00:00Z")), "Good afternoon");
  assert.equal(greetingAt(new Date("2026-12-24T16:00:00Z")), "Good evening");
  assert.equal(greetingAt(new Date("2026-12-24T22:30:00Z")), "Good morning");
});
