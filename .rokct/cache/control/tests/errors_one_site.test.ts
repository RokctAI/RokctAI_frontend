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

// The hub web panel's Errors page on the one site (queue item 250).
// Run: node --import ./nextjs/tests/register.mjs --test nextjs/tests/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  ErrorBoardService,
  HUB_BOARD,
  HUB_MARK_SEEN,
  PLATFORM_BOARD,
  PLATFORM_MARK_SEEN,
} from "../templates/app/services/control/errors.ts";

const BOARD = { errors_24h: 3, bugs: 1, tenants_affected: 2, tenants_total: 3, tenants_down: null, rows: [] };

function httpError(status: number) {
  return Object.assign(new Error(`Request failed with status code ${status}`), { response: { status } });
}

/** A fake gateway: answers per cmd, records every cmd asked. */
function gateway(answers: Record<string, () => any>) {
  const asked: Array<[string, Record<string, unknown>]> = [];
  ErrorBoardService.caller = async (cmd, args) => {
    asked.push([cmd, args]);
    const answer = answers[cmd];
    if (!answer) throw httpError(404);
    return answer();
  };
  return asked;
}

test("today's hub: the control cmd answers and the platform method is never asked", async () => {
  const asked = gateway({ [HUB_BOARD]: () => ({ message: BOARD }), [HUB_MARK_SEEN]: () => ({ message: { marked: 1 } }) });
  assert.deepEqual(await ErrorBoardService.board(), BOARD);
  await ErrorBoardService.markSeen("fp1");
  assert.deepEqual(asked, [[HUB_BOARD, {}], [HUB_MARK_SEEN, { fingerprint: "fp1" }]]);
});

test("one site: the hub board is closed (404), so the platform address's board is read", async () => {
  const platform = { ...BOARD, errors_7d: 3 };
  const asked = gateway({
    [HUB_BOARD]: () => { throw httpError(404); },
    [PLATFORM_BOARD]: () => ({ message: platform }),
    [PLATFORM_MARK_SEEN]: () => ({ message: { marked: 3 } }),
  });
  assert.deepEqual(await ErrorBoardService.board(), platform);
  await ErrorBoardService.markSeen("fp1");
  assert.deepEqual(asked.map(([cmd]) => cmd), [HUB_BOARD, PLATFORM_BOARD, HUB_MARK_SEEN, PLATFORM_MARK_SEEN]);
  assert.deepEqual(asked[3][1], { fingerprint: "fp1" });
});

test("a refusal that is not a 404 is shown as it is, with no second call", async () => {
  for (const status of [401, 403, 500]) {
    const asked = gateway({ [HUB_BOARD]: () => { throw httpError(status); }, [PLATFORM_BOARD]: () => ({ message: BOARD }) });
    await assert.rejects(ErrorBoardService.board(), (e: any) => e.response.status === status);
    assert.deepEqual(asked.map(([cmd]) => cmd), [HUB_BOARD], `status ${status}`);
  }
});

test("both addresses refuse: the platform's refusal is the one shown", async () => {
  gateway({ [HUB_BOARD]: () => { throw httpError(404); }, [PLATFORM_BOARD]: () => { throw httpError(401); } });
  await assert.rejects(ErrorBoardService.board(), (e: any) => e.response.status === 401);
});

test("a reply with no rows is an error, whichever cmd answered", async () => {
  gateway({ [HUB_BOARD]: () => { throw httpError(404); }, [PLATFORM_BOARD]: () => ({ message: {} }) });
  await assert.rejects(ErrorBoardService.board(), /returned no rows/);
});
