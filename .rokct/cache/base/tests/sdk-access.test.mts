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

// base_sdk 1.74.0: on the one Pulsar site the menus leave out the links of SDKs the business's plan does not list
// (Ray, 2026-12-19: "So in one site you will also hide buttons in nextjs?"). Run by tests/test_manifest.py against a
// staged copy of components/custom/nav/sdk-access.ts under node's own test runner with type stripping.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SDK_ROUTES, routeAllowed, sdkAllowed, sdkOfRoute, visibleNav } from './sdk-access.ts';

describe('the list', () => {
  it('shows everything until a list arrives, and for "*"', () => {
    for (const sdks of [undefined, null, '*'] as const) {
      assert.equal(sdkAllowed(sdks, 'products'), true);
      assert.equal(routeAllowed(sdks, '/admin/products'), true);
    }
  });

  it('hides an SDK the list leaves out', () => {
    assert.equal(sdkAllowed(['orders'], 'products'), false);
    assert.equal(sdkAllowed(['orders'], 'orders'), true);
    assert.equal(sdkAllowed([], null), true); // a page of no gated SDK
  });
});

describe('the routes', () => {
  it('maps a page to the SDK that installs it, and a sub-page to its parent', () => {
    assert.equal(SDK_ROUTES['/admin/products'], 'products');
    assert.equal(sdkOfRoute('/handson/quotes/SAL-QTN-1/edit'), 'erp');
    assert.equal(sdkOfRoute('/handson/tasks/new'), 'productivity');
    assert.equal(sdkOfRoute('/handson'), null);
    assert.equal(sdkOfRoute('/admin/products'), 'products');
    assert.equal(sdkOfRoute('/admin/products/abc-123?tab=1'), 'products');
    assert.equal(sdkOfRoute('/admin/settings/general'), null); // base's own page
    assert.equal(sdkOfRoute(''), null);
  });

  it('never lists a core or Users page', () => {
    for (const sdk of Object.values(SDK_ROUTES)) {
      assert.ok(!['base', 'comms', 'telemetry', 'auth', 'launch'].includes(sdk), sdk);
    }
  });
});

describe('the menu', () => {
  const menu = [
    { title: 'Dashboard', url: '/admin' },
    { title: 'Products', items: [{ title: 'All', url: '/admin/products' }, { title: 'Reviews', url: '/admin/products/reviews' }] },
    { title: 'Orders', items: [{ title: 'All', url: '/admin/orders' }, { title: 'Blogs', url: '/admin/content/blogs' }] },
    { title: 'Merchants', sdk: 'merchants', items: [{ title: 'Shops', url: '/admin/settings/general' }] },
  ];

  it('keeps every entry with no list', () => {
    assert.deepEqual(visibleNav(menu, undefined), menu);
  });

  it('drops a group whose links are all off the plan, and trims a mixed one', () => {
    const got = visibleNav(menu, ['crm']);
    assert.deepEqual(got.map((i) => i.title), ['Dashboard', 'Orders']);
    assert.deepEqual(got[1].items?.map((i) => i.title), ['Blogs']);
  });

  it('drops a group with its own sdk as a whole', () => {
    assert.deepEqual(visibleNav(menu, ['products', 'orders']).map((i) => i.title), ['Dashboard', 'Products', 'Orders']);
  });
});
