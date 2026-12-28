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

// base_sdk 1.89.0: the chat on a site, without a page. Run by tests/test_site_chat.py against staged copies of
// components/custom/landing/site-chat.ts and site-chat-desk.ts, under node's own test runner with type stripping.
// Ray, 2026-12-26: "It should not eat tokens when visitor open it and not send anything".

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { chatShowsOn, formProblem, KEPT, SiteChatDesk } from "./site-chat-desk.ts";
import { loadSiteChat, lookCss, privacyLink, wordsOf } from "./site-chat.ts";

const THANDI = { name: "Thandi Mokoena", contact: "thandi@example.com" };

function desk(answers: Record<string, unknown>[] = [], kept?: ConstructorParameters<typeof SiteChatDesk>[2]) {
  const sent: Record<string, unknown>[] = [];
  const d = new SiteChatDesk(
    async (body) => {
      sent.push(JSON.parse(JSON.stringify(body)));
      return answers.shift() ?? { chat: "c1", answer: "R2 500.", person: false };
    },
    () => undefined,
    kept,
  );
  return { d, sent };
}

describe("nothing leaves the page before a question", () => {
  it("opening it, an empty message and Talk to a person send nothing", async () => {
    const { d, sent } = desk();
    for (const typed of ["", "   ", "\n\t"]) await d.ask(typed);
    await d.person();
    assert.deepEqual(sent, []);
    assert.equal(d.state.form, "person");
  });

  it("the first question waits for the form, and a wrong form sends nothing", async () => {
    const { d, sent } = desk();
    await d.ask("How much is a website?");
    assert.equal(d.state.form, "ask");
    assert.equal((await d.fill({ name: "Thandi", contact: "nope" }))?.field, "contact");
    assert.equal((await d.fill({ name: " ", contact: THANDI.contact }))?.field, "name");
    await d.ask("Hello?"); // still filling in the form
    assert.deepEqual(sent, []);
    assert.equal(await d.fill(THANDI), null);
    assert.deepEqual(sent, [{ do: "ask", text: "How much is a website?", who: THANDI }]);
    assert.deepEqual(d.state.lines.map((l) => l.who), ["visitor", "helper"]);
    assert.equal(d.state.form, undefined);
  });
});

describe("the chat goes on", () => {
  it("a second question goes with the chat's name and without the visitor's details", async () => {
    const { d, sent } = desk();
    await d.ask("One");
    await d.fill(THANDI);
    await d.ask("Two");
    assert.deepEqual(sent[1], { do: "ask", text: "Two", chat: "c1" });
    assert.ok(!JSON.stringify(d.kept).includes("handi"), "who they are is not kept in the browser");
  });

  it("another page of the site goes on with the same chat", async () => {
    const { d, sent } = desk([], { chat: "c9", lines: [{ who: "visitor", text: "One" }] });
    await d.ask("Two");
    assert.deepEqual(sent, [{ do: "ask", text: "Two", chat: "c9" }]);
  });

  it("the server's words show, and the form stays for another try", async () => {
    const { d, sent } = desk([{ error: "That email address doesn't look right." }]);
    await d.ask("One");
    await d.fill(THANDI);
    assert.equal(d.state.error, "That email address doesn't look right.");
    assert.equal(d.state.form, "ask");
    await d.fill(THANDI);
    assert.equal(sent.length, 2);
    assert.equal(d.state.lines.length, 2); // the question stands there once
  });

  it("a question sent twice at once goes once", async () => {
    const { d, sent } = desk([], { chat: "c1", lines: [] });
    await Promise.all([d.ask("One"), d.ask("One")]);
    assert.equal(sent.length, 1);
  });
});

describe("a person", () => {
  it("is offered when the Stick can't answer, and told how they will hear", async () => {
    const { d, sent } = desk([{ chat: "c1", answer: "Print is priced per job.", person: true }, { chat: "c1", sent: true, by: "email" }]);
    await d.ask("Can you print 500 menus?");
    await d.fill(THANDI);
    assert.equal(d.state.offer, true);
    await d.person();
    assert.deepEqual(sent[1], { do: "person", chat: "c1" });
    assert.equal(d.state.sent, "email");
    await d.person();
    assert.equal(sent.length, 2);
  });

  it("stands in when the day's answers are used up", async () => {
    const { d } = desk([{ chat: "c1", answer: null, person: true, closed: true }]);
    await d.ask("How much?");
    await d.fill(THANDI);
    assert.equal(d.state.lines.at(-1)?.text, KEPT);
    assert.equal(d.state.offer, true);
  });

  it("without a question takes the form only", async () => {
    const { d, sent } = desk([{ chat: "c1", sent: true, by: "phone" }]);
    await d.person();
    await d.fill({ name: "Thandi", contact: "082 123 4567" });
    assert.deepEqual(sent, [{ do: "person", who: { name: "Thandi", contact: "082 123 4567" } }]);
    assert.equal(d.state.sent, "phone");
  });

  it("somebody in danger went to a person already", async () => {
    const { d } = desk([{ chat: "c1", answer: "Please call 112 now.", person: true, sent: true }]);
    await d.ask("Help");
    await d.fill({ ...THANDI, guardian: true });
    assert.equal(d.state.sent, "yes");
    assert.equal(d.state.offer, false);
  });
});

describe("the rules", () => {
  it("the form takes a name and an email address or a number", () => {
    for (const contact of ["a@b.co", "082 123 4567", "+27 (82) 123-4567", " thandi@example.co.za "]) assert.equal(formProblem({ name: "Zo", contact }), null, contact);
    for (const contact of ["", "a@b", "a b@c.de", "a@b.co, c@d.co", "12345", "000000000", "082123456x", "1".repeat(16)]) assert.equal(formProblem({ name: "Zo", contact })?.field, "contact", contact);
    for (const name of ["", "Z", "12", "  "]) assert.equal(formProblem({ name, contact: "a@b.co" })?.field, "name", name);
    assert.equal(formProblem({ name: "李 明", contact: "a@b.co" }), null);
  });

  it("the chat keeps to the public pages", () => {
    for (const path of ["/", "/landing", "/legal/privacy", "/pricing", "/administration"]) assert.equal(chatShowsOn(path), true, path);
    for (const path of ["/admin", "/admin/settings", "/handson/all/lms", "/login", "/register", "/checkout/x"]) assert.equal(chatShowsOn(path), false, path);
  });

  it("a page's words are its words, without its addresses", () => {
    assert.deepEqual(wordsOf({ title: "Prices", items: [{ icon: "tag", text: " One\n plan " }, { href: "/x", label: "More" }], n: 3, off: null }), ["Prices", "One plan", "More"]);
  });

  it("a site without a chat has none, and a broken one never breaks a page", async () => {
    assert.equal(await loadSiteChat([]), null);
    assert.equal(await loadSiteChat(), null);
    const error = console.error;
    console.error = () => undefined;
    assert.equal(await loadSiteChat([{ id: "x", load: () => Promise.reject(new Error("gone")) }]), null);
    console.error = error;
  });

  it("the look becomes variables, and the privacy link is the site's own page", () => {
    const look = { button: "#fff", onButton: "#000", panel: "#111", ground: "#222", accent: "red;}body{display:none", onAccent: "#fff", theirs: "#333", ink: "#eee", soft: "#aaa", line: "#444" };
    const css = lookCss({ look, darkLook: { ...look, panel: "#000" } });
    assert.ok(css.startsWith(".rc-chat{--rc-button:#fff;"));
    assert.ok(css.includes(".dark .rc-chat{") && css.includes("--rc-panel:#000"));
    assert.equal(css.split("{").length, 3);
    assert.equal(privacyLink([{ name: "terms", title: "Terms" }, { name: "Privacy policy", title: "Privacy" }]), "/legal/Privacy%20policy");
    assert.equal(privacyLink([{ name: "terms", title: "Terms" }]), undefined);
  });
});
