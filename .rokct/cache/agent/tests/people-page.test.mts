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

// The words of the page with a business's people. Run by test_sticks_panel.py.

import assert from "node:assert/strict";
import { test } from "node:test";

import { firstName, inARow, initials, put } from "./words.ts";

test("names in a row", () => {
  assert.equal(inARow([], "{a} and {b}"), "");
  assert.equal(inARow(["Naledi"], "{a} and {b}"), "Naledi");
  assert.equal(inARow(["Naledi", "Thabo", "Zola"], "{a} en {b}"), "Naledi, Thabo en Zola");
});

test("a name is put in as it is", () => {
  assert.equal(put("Take {name} off {business}?", { name: "$& {business}", business: "Sunny" }), "Take $& {business} off Sunny?");
  assert.equal(put("{constructor} {other}", {}), "{constructor} {other}");
});

test("first names and letters", () => {
  assert.equal(firstName("  Sipho Dube "), "Sipho");
  assert.equal(initials("Naledi Mokoena-van der Westhuizen"), "NW");
  assert.equal(initials("lerato@sunny.test"), "L");
  assert.equal(initials(""), "?");
});
