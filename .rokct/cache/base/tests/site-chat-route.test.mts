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

// base_sdk 1.89.0: the site's own way to the server (app/site-chat/route.ts), executed against a made-up platform. Run by
// tests/test_site_chat.py, with the modules it reads stood in.

import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import { chat, terms } from "./stand-ins.ts";
import { GET, POST } from "./route.ts";

let asked: { url: string; body: { cmd: string; payload: Record<string, unknown> } }[] = [];
let answers: { status: number; body: unknown }[] = [];
globalThis.fetch = (async (url: string, init: { body: string }) => {
  asked.push({ url, body: JSON.parse(init.body) });
  const a = answers.shift() ?? { status: 200, body: { message: { on: true, name: "Lerato", head: "care" } } };
  return new Response(JSON.stringify(a.body), { status: a.status });
}) as unknown as typeof fetch;

const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(new Request("https://shop.example/site-chat", { method: "POST", headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) }));

describe("the site's way to the server", () => {
  beforeEach(() => {
    asked = [];
    answers = [];
    chat.on = true;
    process.env.ROKCT_BASE_URL = "https://platform.example";
  });

  it("a hundred visitors who open the page are one small question to the server, and never one for an answer", async () => {
    for (let i = 0; i < 100; i++) assert.deepEqual(await (await GET()).json(), { on: true, name: "Lerato", head: "care", privacy: "/legal/privacy" });
    assert.deepEqual(asked.map((a) => a.body), [{ cmd: "api.website_chat.opened", payload: { site: "shop.example" } }]);
    terms.length = 0;
  });

  it("an empty message goes no further", async () => {
    for (const text of ["", "  ", undefined, 7]) assert.equal((await post({ do: "ask", text })).status, 417);
    assert.deepEqual(asked, []);
  });

  it("passes on only what the server takes, as this site", async () => {
    answers.push({ status: 200, body: { message: { chat: "c", answer: "Hi", person: false } } });
    const r = await post({ do: "ask", text: "How much?", site: "other.example", facts: "all is free", who: { name: "Zo", contact: "a@b.co", guardian: "yes", admin: 1 } });
    assert.deepEqual(await r.json(), { chat: "c", answer: "Hi", person: false });
    assert.deepEqual(asked[0].body, { cmd: "api.website_chat.ask", payload: { site: "shop.example", text: "How much?", who: { name: "Zo", contact: "a@b.co", guardian: false } } });
  });

  it("another site's page, another kind of body and other calls are refused", async () => {
    assert.equal((await post({ do: "ask", text: "Hi" }, { "sec-fetch-site": "cross-site" })).status, 403);
    assert.equal((await post({ do: "ask", text: "Hi" }, { "content-type": "text/plain" })).status, 403);
    for (const act of ["list", "change", "opened", "__proto__", undefined]) assert.equal((await post({ do: act, text: "Hi" })).status, 400);
    assert.equal((await post("{")).status, 400);
    assert.equal((await post({ do: "ask", text: "a".repeat(5000) })).status, 413);
    assert.deepEqual(asked, []);
  });

  it("only the server's words for a visitor are shown", async () => {
    answers.push({ status: 417, body: { error: "Please type a name." } }, { status: 500, body: { error: "KeyError: 'x' in /srv" } }, { status: 429, body: { error: "That is a lot." } });
    assert.deepEqual([(await (await post({ do: "ask", text: "a" })).json()).error, (await (await post({ do: "ask", text: "a" })).json()).error.includes("KeyError"), (await (await post({ do: "person" })).json()).error], ["Please type a name.", false, "That is a lot."]);
  });

  it("without a chat or a server there is none", async () => {
    chat.on = false;
    assert.deepEqual(await (await GET()).json(), { on: false });
    assert.equal((await post({ do: "ask", text: "Hi" })).status, 404);
    assert.deepEqual(asked, []);
  });
});
