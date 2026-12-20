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
// The platform gateway as the tests script it: globalThis.__replies maps a
// cmd to a function of (payload, options); every call is kept in
// globalThis.__calls. A cmd with no reply is a refused call.

export class PlatformGatewayError extends Error {
  constructor(reason) {
    super(reason);
    this.reason = reason;
  }
}

export async function platformCall(cmd, payload, options = {}) {
  (globalThis.__calls ??= []).push({ cmd, payload, options });
  const reply = (globalThis.__replies ?? {})[cmd];
  if (!reply) throw new PlatformGatewayError("http_error");
  return reply(payload, options);
}
