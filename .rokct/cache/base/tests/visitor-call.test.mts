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

// A call counted against the visitor, tried against two real servers on this
// computer: the "inside" one and the "public" one. Run by test_manifest.py,
// beside platform-gateway.test.mts.

import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, beforeEach, describe, it } from 'node:test';

import { platformCall } from './platform-gateway.ts';
import { fetchForVisitor, insideUrl, visitorAddress } from './visitor-call.ts';

const headers = (h: Record<string, string>) => ({ get: (n: string) => h[n.toLowerCase()] ?? null });

interface Heard { who: string; headers: http.IncomingHttpHeaders; url?: string; body: string }
let heard: Heard[] = [];
let answer = { status: 200, body: '{"message":{"status_code":200}}' };

function server(who: string): Promise<http.Server> {
  const s = http.createServer((q, r) => {
    let body = '';
    q.on('data', (d) => (body += d));
    q.on('end', () => {
      heard.push({ who, headers: q.headers, url: q.url, body });
      r.writeHead(answer.status, { 'content-type': 'application/json' });
      r.end(answer.body);
    });
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s)));
}
const at = (s: http.Server) => `http://127.0.0.1:${(s.address() as AddressInfo).port}`;

describe('whose address', () => {
  it('is what the front door wrote last, never what the visitor wrote before it', () => {
    assert.equal(visitorAddress(headers({ 'x-forwarded-for': '102.65.1.7' })), '102.65.1.7');
    assert.equal(visitorAddress(headers({ 'x-forwarded-for': '8.8.8.8, 102.65.1.7' })), '102.65.1.7');
    assert.equal(visitorAddress(headers({ 'x-forwarded-for': '2c0f:f4c0::1' })), '2c0f:f4c0::1');
  });
  it('is nothing when there is none, or something else', () => {
    for (const value of ['', 'unknown', 'cafe', '1.2.3.4\r\nhost: x', '1.2.3.4, '])
      assert.equal(visitorAddress(headers({ 'x-forwarded-for': value })), undefined, value);
    assert.equal(visitorAddress(null), undefined);
  });
});

describe('the inside way', () => {
  const env = { ROKCT_INNER_ORIGIN: 'http://hub-app:8000', ROKCT_INNER_HOSTS: 'platform.shell.co, .shell.co' };
  it('is for our own server names only', () => {
    assert.equal(insideUrl('https://platform.shell.co/api/x?a=1', env)?.href, 'http://hub-app:8000/api/x?a=1');
    assert.equal(insideUrl('https://acme.shell.co/api/x', env)?.href, 'http://hub-app:8000/api/x');
    for (const url of ['https://shell.co/x', 'https://evilshell.co/x', 'https://shell.co.evil.com/x'])
      assert.equal(insideUrl(url, env), undefined, url);
  });
  it('is off without the settings', () => {
    assert.equal(insideUrl('https://platform.shell.co/x', {}), undefined);
    assert.equal(insideUrl('https://platform.shell.co/x', { ROKCT_INNER_ORIGIN: 'http://hub-app:8000' }), undefined);
    assert.equal(insideUrl('https://a.shell.co/x', { ...env, ROKCT_INNER_HOSTS: 'platform.shell.co,' }), undefined);
    assert.equal(insideUrl('https://a.shell.co/x', { ...env, ROKCT_INNER_HOSTS: '.' }), undefined);
  });
});

describe('a call for a visitor', () => {
  let inner: http.Server;
  let outer: http.Server;
  before(async () => {
    [inner, outer] = [await server('inside'), await server('public')];
  });
  after(() => {
    inner.close();
    outer.close();
    delete process.env.ROKCT_INNER_ORIGIN;
    delete process.env.ROKCT_INNER_HOSTS;
  });
  beforeEach(() => {
    heard = [];
    answer = { status: 200, body: '{"message":{"status_code":200}}' };
    process.env.ROKCT_INNER_ORIGIN = at(inner);
    process.env.ROKCT_INNER_HOSTS = '127.0.0.1';
  });
  const login = (options = {}) =>
    platformCall('api.user.login', { usr: 'ann@acme.io', pwd: 'é' }, {
      baseUrl: at(outer),
      session: null,
      requireAuth: false,
      throwOnError: true,
      request: { headers: headers({ 'x-forwarded-for': '102.65.1.7' }) },
      ...options,
    });

  it('goes straight in, with the address, under the name it was meant for', async () => {
    assert.deepEqual(await login({ visitor: true }), { status_code: 200 });
    assert.deepEqual(heard.map((h) => h.who), ['inside']);
    assert.equal(heard[0].headers['x-forwarded-for'], '102.65.1.7');
    assert.equal(heard[0].headers['x-forwarded-proto'], 'https');
    assert.equal(heard[0].headers.host, new URL(at(outer)).host);
    assert.deepEqual(JSON.parse(heard[0].body), { cmd: 'api.user.login', payload: { usr: 'ann@acme.io', pwd: 'é' } });
  });
  it('takes the public way, with no address, when nobody asked for it or none is known', async () => {
    await login();
    await login({ visitor: true, request: { headers: headers({}) } });
    delete process.env.ROKCT_INNER_ORIGIN;
    await login({ visitor: true });
    assert.deepEqual(heard.map((h) => h.who), ['public', 'public', 'public']);
    assert.deepEqual(heard.map((h) => h.headers['x-forwarded-for']), [undefined, undefined, undefined]);
  });
  it('hands on what the server says', async () => {
    answer = { status: 429, body: '{"error":"Too many"}' };
    await assert.rejects(login({ visitor: true }), (e: { status?: number }) => e.status === 429);
    assert.deepEqual(heard.map((h) => h.who), ['inside']);
  });
  it('takes the public way when the inside one does not answer', async () => {
    process.env.ROKCT_INNER_ORIGIN = 'http://127.0.0.1:1';
    assert.deepEqual(await login({ visitor: true }), { status_code: 200 });
    assert.deepEqual(heard.map((h) => h.who), ['public']);
  });
  it('stops when the caller gives up', async () => {
    const init = { method: 'POST', body: '{}', signal: AbortSignal.abort() };
    await assert.rejects(fetchForVisitor(`${at(outer)}/x`, init, '102.65.1.7'));
    assert.deepEqual(heard, []);
  });
});
