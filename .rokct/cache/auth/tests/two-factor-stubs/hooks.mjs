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
// Resolve hooks for two-factor-sign-in.test.mts (queue item 253): the host
// and package modules auth.ts and actions.ts import are answered by the
// small stubs beside this file, and the staged auth.ts, actions.ts and
// two-factor.ts are found without their .ts extension, as Next.js finds them.

const STUBS = {
  "next-auth": "next-auth.mjs",
  "next-auth/providers/credentials": "credentials.mjs",
  "next/headers": "next-headers.mjs",
  "@/app/services/base/platform-gateway": "platform-gateway.mjs",
  "@/app/services/base/tenant-host-control": "tenant-host-control.mjs",
  "./auth.config": "auth-config.mjs",
  "./tenant-link": "tenant-link.mjs",
  "./register-link": "nothing.mjs",
  "./register-provision": "nothing.mjs",
  "./register-provision-default": "nothing.mjs",
  "./signup-source": "nothing.mjs",
};
const STAGED = new Set(["./auth", "./actions", "./two-factor"]);

export async function resolve(specifier, context, next) {
  if (STUBS[specifier]) {
    return { url: new URL(STUBS[specifier], import.meta.url).href, shortCircuit: true };
  }
  if (STAGED.has(specifier)) {
    return next(specifier + ".ts", context);
  }
  return next(specifier, context);
}
