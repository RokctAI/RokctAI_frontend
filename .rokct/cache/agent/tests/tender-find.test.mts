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

// How the signed-in home names a tender a Stick found. Run by test_sticks_panel.py.

import assert from "node:assert/strict";
import { test } from "node:test";

import { findIn, named } from "./tender-find.ts";
import { plainCase } from "./tender-words.ts";

// Ray's own card on 2026-12-23, and the public list's row for it.
const ASKED = "I found a tender that fits you: PR00000016361, from Automotive Industry Development Centre (AIDC). It closes on 2027-01-08. Shall I take it on?";
const ROW = {
  title: "Tender Opportunity: PR00000016361", tender_number: "ocds-9t57fa-182158", institution: "Automotive Industry Development Centre (AIDC)", province: "Gauteng",
  description: "REQUEST FOR POTENTIAL SERVICE PROVIDERS TO SUBMIT A QUOTATION TO AIDC FOR A SYSTEM TO ALLOW AIDC, TENANTS AND SITES TO MAKE AND RECEIVE EXTERNAL CALLS, AND TO DO REPORTS FOR MONTHLY BILLING.",
};

test("a find that says only the buyer's number goes by what the work is", () => {
  const find = named(findIn(ASKED)!, [{ title: "Tender Opportunity: PR1" }, ROW]);
  assert.deepEqual(find, {
    kind: "tender", business: "", number: "PR00000016361", from: "Automotive Industry Development Centre (AIDC)", closes: "2027-01-08",
    title: "A system to allow AIDC, tenants and sites to make and receive external calls, and to do reports for monthly billing",
  });
});

test("without the list it keeps the number, and no work is made up", () => {
  assert.deepEqual(named(findIn(ASKED)!), { ...findIn(ASKED)!, title: "", number: "PR00000016361" });
});

test("a business, a grant, words for a title, and no buyer or date", () => {
  assert.deepEqual(named(findIn("I found a grant that fits Sunny Bakery: Small shop growth fund. Shall I take it on?")!), {
    kind: "grant", business: "Sunny Bakery", title: "Small shop growth fund", number: "", from: "", closes: "",
  });
});

test("a question cut short still gives its parts", () => {
  assert.deepEqual(findIn("I found a tender that fits you: PR00000016361, from Automotive Industry Development…"), {
    kind: "tender", business: "", title: "PR00000016361", number: "", from: "Automotive Industry Development…", closes: "",
  });
  assert.equal(named(findIn("I found a tender that fits you: PR00000016361, from Automotive Industry Development…")!, [ROW]).from, ROW.institution);
});

test("any other question is left alone, and only capitals are quietened", () => {
  assert.equal(findIn("Should I send the quote for 120 rolls?"), null);
  assert.equal(plainCase("Value: R20"), "Value: R20");
  assert.equal(plainCase("CLEANING OF OFFICES IN PRETORIA"), "Cleaning of offices in Pretoria");
});
