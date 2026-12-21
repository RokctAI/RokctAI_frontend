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

import { ControlBaseService } from "@/app/services/control/base";

// The hub's error dashboard (Ray 2026-11-22: hub only, tenants never see it,
// it would expose our source). Every tenant's backend errors, sent hourly,
// plus the hub's own: where it happened (file : function : line), how often,
// which version. Cleaned at the source: no secrets, customers by ID only.
// Cmds (System Manager only): control:error_board, control:error_mark_seen
// (control fleet/pulsar/cmds_ported.py -> core pulsar.error_dashboard).
// Caller: app/actions/handson/control/errors/errors.ts.
//
// One site (queue item 250): in business mode the hub's own board is closed at
// every address (core #2014: every error row is the platform's), so the
// control cmds answer 404 there. The platform address has the same board as
// platform methods, api.platform.error_board and api.platform.error_mark_seen,
// for a platform administrator. So each call asks the control cmd first, as
// today's hub has always answered, and only on a 404 asks the platform
// method. Any other refusal (401, 403, a server error) is shown as it is, so a
// sign-in problem is never hidden behind a second call.
// Why fixed (fixed by Claude Duet, 2026-12-20): without this the page showed
// "Could not load the errors." from the day the hub moves to the one site.

export interface ErrorFrame {
  file: string;
  function: string;
  line: number;
}

export interface ErrorBug {
  fingerprint: string;
  where: string;
  error: string;
  tenants: number;
  times: number;
  last_seen: string;
  seen: boolean;
  version: string | null;
  commit: string | null;
  request_id: string | null;
  path: string | null;
  frames: ErrorFrame[];
  reference: [string, string] | null;
}

export interface ErrorBoard {
  errors_24h: number;
  bugs: number;
  tenants_affected: number;
  tenants_total: number | null;
  tenants_down: number | null;
  rows: ErrorBug[];
}

function unwrap<T>(response: any): T {
  return (response?.message ?? response) as T;
}

export const HUB_BOARD = "control:error_board";
export const HUB_MARK_SEEN = "control:error_mark_seen";
export const PLATFORM_BOARD = "api.platform.error_board";
export const PLATFORM_MARK_SEEN = "api.platform.error_mark_seen";

type Caller = (cmd: string, args: Record<string, unknown>) => Promise<any>;

/** True when the server answered 404: the cmd is not served at this address. */
export function isNotFound(e: any): boolean {
  const status = e?.response?.status ?? e?.status ?? e?.httpStatus;
  return Number(status) === 404;
}

/** The hub cmd, or on the one site (a 404 for it) the platform address's method. */
export async function hubOrPlatform(call: Caller, hubCmd: string, platformCmd: string, args: Record<string, unknown>) {
  try {
    return await call(hubCmd, args);
  } catch (e) {
    if (!isNotFound(e)) throw e;
    return await call(platformCmd, args);
  }
}

export class ErrorBoardService {
  static caller: Caller = (cmd, args) => ControlBaseService.call(cmd, args);

  static async board(): Promise<ErrorBoard> {
    const res = unwrap<ErrorBoard>(await hubOrPlatform(this.caller, HUB_BOARD, PLATFORM_BOARD, {}));
    if (!res || !Array.isArray(res.rows)) throw new Error("the error board returned no rows");
    return res;
  }

  static async markSeen(fingerprint: string): Promise<void> {
    await hubOrPlatform(this.caller, HUB_MARK_SEEN, PLATFORM_MARK_SEEN, { fingerprint });
  }
}
