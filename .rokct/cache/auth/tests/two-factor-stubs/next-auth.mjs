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
// next-auth 5's surface that auth.ts and actions.ts touch. NextAuth keeps
// the config, and its server signIn runs the credentials provider's
// authorize the way @auth/core 0.41 does: an AuthError thrown by authorize
// comes back to the caller as it is (server signIn is "raw"), and a null
// user is a CredentialsSignin.

export class AuthError extends Error {}
export class CredentialsSignin extends AuthError {
  code = "credentials";
  get type() {
    return "CredentialsSignin";
  }
}

export default function NextAuth(config) {
  globalThis.__authConfig = config;
  const signIn = async (provider, options = {}) => {
    const { redirect, ...credentials } = options;
    const user = await config.providers[0].authorize(credentials);
    if (!user) throw new CredentialsSignin();
    globalThis.__signedIn = user;
    return "/";
  };
  return { handlers: {}, auth: async () => null, signIn, signOut: async () => {} };
}
