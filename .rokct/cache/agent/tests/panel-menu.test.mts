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

// Which panel pages a person sees on usesticks.com. Staged and run by
// test_sticks_panel.py, with base_sdk's sdk-access stood in for (./sdk-access.ts).

import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { addsFor, currentPage, hitsFor, isPlatformPage, pagesFor, partsOf } from "./menu.ts";

const PAGES = [
  { href: "/handson/control/fleet", label: "Fleet" },
  { href: "/handson/control/errors", label: "Errors" },
  { href: "/handson/all/crm/dashboard", label: "CRM" },
  { href: "/handson/all/accounting/accounts", label: "Accounting" },
];
const seen = (person: Parameters<typeof pagesFor>[1]) => pagesFor(PAGES, person).map((p) => p.label);

describe("the panel's menu", () => {
  it("shows a business only its own plan's pages, and never a platform page", () => {
    const business = { staff: false };
    assert.deepEqual(seen({ ...business, sdks: ["crm"] }), ["CRM"]);
    assert.deepEqual(seen({ ...business, sdks: ["crm", "control"] }), ["CRM"]);
    assert.deepEqual(seen({ ...business, sdks: "*" }), ["CRM", "Accounting"]);
    assert.deepEqual(seen({ ...business, sdks: [] }), []);
  });

  it("shows whoever runs the platform its pages and their own business's", () => {
    assert.deepEqual(seen({ staff: true, sdks: "*" }), ["Fleet", "Errors", "CRM", "Accounting"]);
  });

  it("knows a platform page by its address, not by a look-alike", () => {
    assert.equal(isPlatformPage("/handson/control"), true);
    assert.equal(isPlatformPage("/handson/controlled"), false);
  });

  it("marks the page that is open, also on a page below it", () => {
    assert.equal(currentPage(PAGES, "/handson/control/fleet/docker-1"), "/handson/control/fleet");
    assert.equal(currentPage(PAGES, "/handson"), null);
    assert.equal(currentPage([...PAGES, { href: "/handson/control", label: "x" }], "/handson/control/errors"), "/handson/control/errors");
  });

  it("stands in two parts, and leaves out one that has no page", () => {
    assert.deepEqual(partsOf(PAGES).map((p) => [p.label, p.pages.length]), [["Business", 2], ["Platform", 2]]);
    assert.deepEqual(partsOf(PAGES.slice(2)).map((p) => p.key), ["business"]);
  });
});

describe("search anything", () => {
  const LIST = [
    { href: "/handson/quotes", label: "Quotes", add: { href: "/handson/quotes/new", label: "New quote" } },
    { href: "/handson/tasks", label: "Tasks" },
  ];
  const found = (typed: string) => hitsFor(LIST, typed).map((h) => `${h.kind} ${h.href}`);

  it("shows every page and what can be added before a word is typed", () => {
    assert.deepEqual(found(" "), ["page /handson/quotes", "page /handson/tasks", "add /handson/quotes/new"]);
  });

  it("goes by the start of any word, and offers to look in the lists", () => {
    assert.deepEqual(found("qu"), ["page /handson/quotes", "add /handson/quotes/new", "find /handson/quotes?search=qu"]);
    assert.deepEqual(found("Sunny & Co"), ["find /handson/quotes?search=Sunny+%26+Co"]);
  });

  it("offers only the pages it was given", () => assert.deepEqual(hitsFor([], "quote"), []));
});

it("a business that doesn't pay is offered its quotes, and to pay for the rest", () => {
  const pages = [
    { href: "/handson/quotes", add: [{ href: "/handson/quotes/new", label: "New quote", unpaid: "quotes" }] },
    { href: "/handson/invoices", add: [{ href: "/handson/invoices/new", label: "New invoice", unpaid: "pay" }] },
    { href: "/handson/tasks", add: [{ href: "/handson/tasks/new", label: "New task" }] },
  ] as never;
  assert.equal(addsFor(pages, null).length, 3);
  assert.deepEqual(addsFor(pages, 1).map((a) => a.note), ["{n} left", "Pay again first"]);
  assert.deepEqual(addsFor(pages, 0).map((a) => a.note), ["Pay again first", "Pay again first"]);
});
