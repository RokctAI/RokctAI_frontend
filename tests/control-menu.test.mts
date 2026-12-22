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

// The control panel's menu (app/handson/control-menu.ts, queue item 273).
//
//     node --experimental-strip-types --no-warnings --test \
//       tests/control-menu.test.mts

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

import {
  CONTROL_PAGES_ON_PULSAR,
  controlMenu,
} from "../app/handson/control-menu.ts";
import { PANEL_NAME, isPanelPath } from "../app/handson/panel-name.ts";

const layout = readFileSync("app/handson/layout.tsx", "utf8");
const start = layout.indexOf("const controlItems = [");
const list = layout.slice(start, layout.indexOf("\n];", start));
const staff = ["System Manager", "Administrator"];
const items = [...list.matchAll(/href: "([^"]+)"/g)].map(([, href]) => ({
  href,
  roles: staff,
}));

test("staff see the pages that work, in the layout's order", () => {
  assert.ok(items.length > CONTROL_PAGES_ON_PULSAR.length);
  assert.deepEqual(
    controlMenu(items, ["System Manager"]).map((i) => i.href),
    CONTROL_PAGES_ON_PULSAR,
  );
});

test("anyone else sees none of them", () => {
  for (const roles of [[], ["user"], ["Business Admin"], ["seller"]])
    assert.deepEqual(controlMenu(items, roles), []);
  assert.deepEqual(controlMenu([{ href: "/handson/control" }], staff), []);
});

test("the layout fills its menu, and every page on it is there", () => {
  assert.match(layout, /controlMenu\(controlItems, userRoles\)/);
  for (const href of CONTROL_PAGES_ON_PULSAR) {
    const page = `app${href}/page.tsx`;
    const fromSdk = `.rokct/cache/control/templates/${page}`;
    assert.ok(existsSync(page) || existsSync(fromSdk), page);
  }
});

test("the dashboard's cards are the same pages", () => {
  const page = readFileSync("app/handson/control/page.tsx", "utf8");
  const cards = [...page.matchAll(/href: "([^"]+)"/g)].map(([, href]) => href);
  assert.deepEqual(cards, CONTROL_PAGES_ON_PULSAR.slice(1));
});

test("the panel carries its own name, and no site badge", () => {
  assert.equal(PANEL_NAME, "Sticks Platforms Control");
  const page = readFileSync("app/handson/control/page.tsx", "utf8");
  for (const src of [layout, page])
    assert.doesNotMatch(src, /PLATFORM_NAME|<Branding|AiStatusPill/);
});

test("the header changes its name on the panel's pages only", () => {
  for (const path of ["/handson", "/handson/control", "/handson/control/errors"])
    assert.ok(isPanelPath(path), path);
  for (const path of ["/", "/landing", "/login", "/handsonly", "/chat/1", null])
    assert.ok(!isPanelPath(path), String(path));
});
