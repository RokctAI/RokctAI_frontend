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

// What the control panel's menu shows (queue item 273). Pure: no imports, so
// tests/control-menu.test.mts runs it on its own.

/**
 * The control pages the hub answers on Pulsar: their data comes from the
 * hub's own `control:` cmds (control_sdk). The other pages under
 * /handson/control still ask for `frappe.client.*`, which Pulsar refuses, so
 * they open empty. They keep their addresses and stay off the menu until they
 * are moved to hub cmds; add a page here when it is.
 */
export const CONTROL_PAGES_ON_PULSAR: readonly string[] = [
  "/handson/control",
  "/handson/control/fleet",
  "/handson/control/feature-switches",
  "/handson/control/errors",
];

/** The entries a person with these roles sees: a page that works, for one of its roles. */
export function controlMenu<T extends { href: string; roles?: string[] }>(
  items: readonly T[],
  userRoles: readonly string[],
): T[] {
  return items.filter(
    (item) =>
      CONTROL_PAGES_ON_PULSAR.includes(item.href) &&
      (item.roles ?? []).some((role) => userRoles.includes(role)),
  );
}
