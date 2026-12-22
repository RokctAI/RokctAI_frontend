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

import "server-only";

// base_sdk's admin actions ask for a signed-in client. This site has no
// sign-in and no backend, and middleware.ts answers 404 for the pages that
// would ask, so there is never one to give.
export interface PaaSClient {
  call<T = any>(options: {
    method: string;
    args?: Record<string, unknown>;
  }): Promise<T>;
}

export async function getPaaSClient(): Promise<PaaSClient> {
  throw new Error("This site has no backend");
}
