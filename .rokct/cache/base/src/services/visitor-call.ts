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

/**
 * A call the server should count against the visitor, not against this
 * website: signing in, signing up, codes. The website asks for all its
 * visitors from one address, so without this one person who guesses at a
 * password held up everybody who signs in here (agent queue item 697).
 *
 * The visitor's address goes along only on the inside way: straight to the
 * server's container, over the network that nobody outside can reach
 * (`ROKCT_INNER_ORIGIN`, for the host names in `ROKCT_INNER_HOSTS`; an entry
 * that starts with a dot covers every name under it). The server believes an
 * address only from there. On the public way the front door writes over it.
 *
 * A visitor can't choose the address: the front door in front of this website
 * writes `X-Forwarded-For` itself, and only its last entry is read here.
 *
 * Without the two settings, or when the inside way doesn't answer, this is
 * plain `fetch`. Server code only.
 */

type Env = Record<string, string | undefined>;

interface Answer {
  statusCode?: number;
  headers: Record<string, string | string[] | undefined>;
  on(event: 'data', then: (part: Uint8Array) => void): void;
  on(event: 'end', then: () => void): void;
  on(event: 'error', then: (e: Error) => void): void;
}

interface Asked {
  on(event: 'error', then: (e: Error) => void): void;
  end(body: string): void;
}

interface Http {
  request(
    url: string,
    options: { method: string; headers: Record<string, string>; signal?: AbortSignal | null },
    then: (answer: Answer) => void,
  ): Asked;
}

// Module-scoped so this file typechecks with or without @types/node. `http`
// is asked of node itself: an import would break a bundle for the edge.
declare const process: { env: Env; getBuiltinModule?: (name: string) => unknown };

const ADDRESS = /^(?=.*[.:])[0-9a-f.:]{3,45}$/i;

/** The address the front door saw, or undefined. */
export function visitorAddress(
  headers?: { get(name: string): string | null } | null,
): string | undefined {
  const last = (headers?.get('x-forwarded-for') ?? '').split(',').pop()?.trim() ?? '';
  return ADDRESS.test(last) ? last : undefined;
}

/** The inside address of [url]'s server, or undefined when it has none. */
export function insideUrl(url: string, env: Env = process.env): URL | undefined {
  const origin = env.ROKCT_INNER_ORIGIN?.trim();
  if (!origin) return undefined;
  const { hostname, pathname, search } = new URL(url);
  const covered = (env.ROKCT_INNER_HOSTS ?? '')
    .split(',')
    .map((name) => name.trim().toLowerCase())
    .some((name) =>
      name.startsWith('.')
        ? name.length > 1 && hostname.endsWith(name)
        : name !== '' && hostname === name,
    );
  return covered ? new URL(pathname + search, origin) : undefined;
}

/** `fetch` of a POST with a text body, counted against the visitor at [address]. */
export async function fetchForVisitor(
  url: string,
  init: RequestInit,
  address: string | undefined,
): Promise<Response> {
  const { body } = init;
  const inside = address && typeof body === 'string' ? insideUrl(url) : undefined;
  const http = inside && (process.getBuiltinModule?.('node:http') as Http | undefined);
  if (!inside || !http || !address || typeof body !== 'string') return fetch(url, init);
  try {
    return await ask(http, inside, new URL(url).host, { ...init, body }, address);
  } catch (e) {
    if (init.signal?.aborted) throw e;
    console.warn('The inside way to the server did not answer; trying the public one', e);
    return fetch(url, init);
  }
}

function ask(
  http: Http,
  inside: URL,
  host: string,
  init: RequestInit & { body: string },
  address: string,
): Promise<Response> {
  const headers: Record<string, string> = {};
  new Headers(init.headers).forEach((value, name) => {
    headers[name] = value;
  });
  // `fetch` can't set Host, and the server picks the business by it.
  Object.assign(headers, {
    host,
    'x-forwarded-for': address,
    'x-forwarded-proto': 'https',
    'content-length': String(new TextEncoder().encode(init.body).length),
  });
  return new Promise((resolve, reject) => {
    const asked = http.request(
      inside.href,
      { method: init.method ?? 'POST', headers, signal: init.signal },
      (answer) => {
        const parts: Uint8Array[] = [];
        answer.on('data', (part) => parts.push(part));
        answer.on('error', reject);
        answer.on('end', () => {
          const status = answer.statusCode ?? 502;
          const empty = status === 204 || status === 304;
          resolve(
            new Response(empty ? null : new Blob(parts as BlobPart[]), {
              status,
              headers: { 'content-type': String(answer.headers['content-type'] ?? 'application/json') },
            }),
          );
        });
      },
    );
    asked.on('error', reject);
    asked.end(init.body);
  });
}
