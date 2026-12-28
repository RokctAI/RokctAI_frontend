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

// What usesticks.com/card says somebody gets who pays again. Run by test_sticks_panel.py.

import assert from "node:assert/strict";
import { test } from "node:test";

import { payAgainOffer } from "./offer.ts";

const same = (words: string) => words;
const pro = { plan: "Pro", cycle: "Monthly", credits: 750, credits_today: 630 };

test("the words Ray chose, with the numbers of this customer", () => {
  assert.equal(payAgainOffer(pro, "R447", same), "Pro, R447 for a full month. You start with 630 credits today, and 750 every month after.");
});

test("somebody who used nothing starts with all of them", () => {
  assert.equal(payAgainOffer({ ...pro, credits_today: 750 }, "R447", same), "Pro, R447 for a full month. You start with 750 credits today, and 750 every month after.");
});

test("a plan by the year buys a full year and still names a month's credits", () => {
  assert.equal(
    payAgainOffer({ plan: "Team", cycle: "Yearly", credits: 900, credits_today: 1234 - 409 }, "R9\u00a0990", same),
    "Team, R9\u00a0990 for a full year. You start with 825 credits today, and 900 every month after.",
  );
});

test("thousands are grouped as the price is", () => {
  assert.match(payAgainOffer({ plan: "Ultra", cycle: "Monthly", credits: 3000, credits_today: 2250 }, "R1", same), /2\u00a0250 credits today, and 3\u00a0000 every/);
});

test("nothing is said while credits aren't counted, and nothing ever speaks of a minus or a debt", () => {
  assert.equal(payAgainOffer({ plan: "Pro", cycle: "Monthly" }, "R447", same), "");
  assert.doesNotMatch(payAgainOffer(pro, "R447", same), /minus|less|owe|debt|used|off/i);
});
