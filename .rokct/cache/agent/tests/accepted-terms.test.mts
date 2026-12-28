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

// What the hub is told somebody accepted at sign-up (agent queue item 1098). Run by test_manifest.py.

import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { acceptedTerms, namedTexts, versionDay } from "./sticks-accepted-terms.ts";
import { siteData } from "./stubs/lib/site-data/read-site-data.ts";

const text = (day: string) => ({ title: "Terms", markdown: `Version of ${day}.\n\n## 1. What Sticks is\n\nVersion of nothing.` });
const loud = console.error;

afterEach(() => {
  siteData.legal = undefined;
  console.error = loud;
});

test("a text's day is the one in its first line", () => {
  assert.equal(versionDay(text("26 December 2026").markdown), "2026-12-26");
  assert.equal(versionDay("\n" + text("3 January 2027").markdown), "2027-01-03");
  for (const none of ["", "Version of 26 Dec 2026.", "Version of December 2026.", "## 1. What Sticks is"]) assert.equal(versionDay(none), null, none);
});

test("every text the site shows is named with its own day", () => {
  siteData.legal = { terms: text("3 January 2027"), "data-agreement": text("26 December 2026"), privacy: text("26 December 2026") };
  assert.equal(acceptedTerms(), "data-agreement 2026-12-26, privacy 2026-12-26, terms 2027-01-03");
  assert.match(acceptedTerms(), /^[a-z][a-z-]{0,30} \d{4}-\d\d-\d\d(, [a-z][a-z-]{0,30} \d{4}-\d\d-\d\d){0,4}$/); // as the hub reads it
});

test("nothing is said to be accepted when the site has no terms, or a text without a day, and the log says so", () => {
  const said: unknown[] = [];
  console.error = (...words) => said.push(words);
  assert.equal(acceptedTerms(), "");
  assert.equal(namedTexts({ privacy: text("26 December 2026") }), "");
  assert.equal(namedTexts({ terms: text("26 December 2026"), privacy: { markdown: "No day." } }), "");
  assert.equal(said.length, 3);
});
