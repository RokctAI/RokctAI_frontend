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

// What a business whose plan has stopped reads. Run by test_sticks_panel.py.

import assert from "node:assert/strict";
import { test } from "node:test";

import { payAgainPath, standingWords } from "./pay-words.ts";

const stopped = { by_hand: false, closes_on: null, deletes_on: null, cleared: false };

test("only this site's own page to pay is linked", () => {
  assert.equal(payAgainPath("https://usesticks.com/card?t=again.1"), "/card?t=again.1");
  for (const wrong of [null, "", "javascript:alert(1)", "https://usesticks.com/card", "https://bad.example/login?t=1", 7]) assert.equal(payAgainPath(wrong), null);
});

test("a day is named only when the server gives one, and leaving goes before deleting", () => {
  assert.equal(standingWords(stopped).day, null);
  assert.doesNotMatch(standingWords(stopped).words, /delete/);
  assert.equal(standingWords({ ...stopped, deletes_on: "2027-01-31" }).day, "2027-01-31");
  assert.match(standingWords({ ...stopped, deletes_on: "2027-01-31", closes_on: "2027-02-03" }).title, /closes on/);
});

test("a plan that staff put on hold asks to write, never to pay", () => {
  for (const closes_on of [null, "2027-01-30"]) assert.doesNotMatch(standingWords({ ...stopped, by_hand: true, closes_on }).words, /[Pp]ay/);
});

test("nothing sounds like a debt", () => {
  for (const u of [stopped, { ...stopped, cleared: true }, { ...stopped, closes_on: "2027-01-30" }, { ...stopped, deletes_on: "2027-01-31" }]) {
    const { title, words } = standingWords(u);
    assert.doesNotMatch(`${title} ${words}`, /\bdue\b|\bowe|debt|minus|overdue/i);
  }
});
