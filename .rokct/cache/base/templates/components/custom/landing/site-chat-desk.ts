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

// What the chat on a site holds and does next, without a page (base_sdk 1.89.0): ./site-chat.client.tsx draws it.
//
// It costs nothing until somebody asks something: opening the chat, closing it and an empty message send nothing at all.
// The first question waits here while the visitor fills in the form; then both go together, once.

// The page's own code: it never imports ./site-chat, which reads on the server what the site says.

export interface Visitor {
  name: string;
  contact: string;
  /** A pupil's: the details are a parent's or guardian's. */
  guardian?: boolean;
}

/** What is wrong with the form, in the words the visitor reads; null when it can be sent. */
export function formProblem(who: Visitor): { field: "name" | "contact"; says: string } | null {
  if (who.name.replace(/[^\p{L}]/gu, "").length < 2) return { field: "name", says: "Please type a name." };
  const contact = who.contact.trim();
  if (contact.includes("@")) {
    return /^[^\s@,<>()]+@[^\s@,<>()]+\.[^\s@,<>()]{2,}$/.test(contact)
      ? null
      : { field: "contact", says: "That email address doesn't look right." };
  }
  const digits = contact.replace(/\D/g, "");
  const ok = digits.length >= 9 && digits.length <= 15 && !/[^\d\s()+.\-/]/.test(contact) && new Set(digits).size >= 3;
  return ok ? null : { field: "contact", says: "Please type an email address or a phone number." };
}

/** Pages that are no part of the public site: the chat stays away from them. */
const NOT_ON = ["/admin", "/manager", "/handson", "/login", "/register", "/forgot-password", "/checkout", "/platform"];

export function chatShowsOn(path: string): boolean {
  return !NOT_ON.some((p) => path === p || path.startsWith(`${p}/`));
}

export type ChatLine = { who: "visitor" | "helper"; text: string };

export interface ChatState {
  lines: ChatLine[];
  /** The chat's secret name, once the server made one. */
  chat?: string;
  /** What the form is up for: a question that waits for its answer, or a person. */
  form?: "ask" | "person";
  waiting?: string;
  busy?: boolean;
  error?: string;
  /** The card that offers a person. */
  offer?: boolean;
  /** It went to a person; how they will hear. */
  sent?: "email" | "phone" | "yes";
}

export type Send = (body: Record<string, unknown>) => Promise<Record<string, unknown>>;

export const AWAY = "We can't answer right now. Please try again a little later.";
/** Shown when the Stick answers no more today, or the server is away: the question is kept for a person. */
export const KEPT = "I can't answer that one right now, but a person can.";

/** Asks the site's own server. Its words for what went wrong come back as { error }. */
export async function sendToSite(body: Record<string, unknown>): Promise<Record<string, unknown>> {
  try {
    const r = await fetch("/site-chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const said = (await r.json()) as Record<string, unknown>;
    return r.ok ? said : { error: typeof said.error === "string" ? said.error : AWAY };
  } catch {
    return { error: AWAY };
  }
}

export class SiteChatDesk {
  state: ChatState;
  private who?: Visitor;
  private readonly send: Send;
  private readonly changed: (state: ChatState) => void;

  constructor(send: Send, changed: (state: ChatState) => void, kept?: Pick<ChatState, "lines" | "chat" | "sent">) {
    this.send = send;
    this.changed = changed;
    this.state = kept ? { ...kept } : { lines: [] };
  }

  private set(more: Partial<ChatState>) {
    this.state = { ...this.state, ...more };
    this.changed(this.state);
  }

  /** What stays when the visitor opens another page of the site. Never who they are. */
  get kept(): Pick<ChatState, "lines" | "chat" | "sent"> {
    const { lines, chat, sent } = this.state;
    return { lines, chat, sent };
  }

  /** The visitor sends what they typed. Nothing typed: nothing happens. */
  async ask(typed: string): Promise<void> {
    const text = typed.trim();
    if (!text || this.state.busy || this.state.form === "ask") return;
    this.set({ lines: [...this.state.lines, { who: "visitor", text }], error: undefined, offer: false });
    if (!this.state.chat) return this.set({ form: "ask", waiting: text });
    await this.answer(text);
  }

  private async answer(text: string): Promise<void> {
    this.set({ busy: true, error: undefined });
    const got = await this.send({ do: "ask", text, chat: this.state.chat, who: this.state.chat ? undefined : this.who });
    if (typeof got.error === "string") {
      // Refused: the question didn't arrive, so it can be sent again from the form or typed anew.
      return this.set({ busy: false, error: got.error, offer: Boolean(this.state.chat) });
    }
    const said = typeof got.answer === "string" && got.answer ? got.answer : KEPT;
    this.set({
      busy: false,
      form: undefined,
      waiting: undefined,
      chat: typeof got.chat === "string" ? got.chat : this.state.chat,
      lines: [...this.state.lines, { who: "helper", text: said }],
      offer: got.person === true && !got.sent && !this.state.sent,
      sent: got.sent ? "yes" : this.state.sent,
    });
  }

  /** "Talk to a person": the form first, for somebody we don't know how to reach. No model is asked. */
  async person(): Promise<void> {
    if (this.state.busy || this.state.sent) return;
    if (!this.state.chat) return this.set({ form: "person", offer: false, error: undefined });
    await this.pass();
  }

  private async pass(): Promise<void> {
    this.set({ busy: true, error: undefined });
    const got = await this.send({ do: "person", text: this.state.waiting, chat: this.state.chat, who: this.state.chat ? undefined : this.who });
    if (typeof got.error === "string") return this.set({ busy: false, error: got.error });
    this.set({
      busy: false,
      form: undefined,
      waiting: undefined,
      offer: false,
      chat: typeof got.chat === "string" ? got.chat : this.state.chat,
      sent: got.by === "phone" ? "phone" : "email",
    });
  }

  /** The form is sent. What is wrong with it is said at its field, and nothing leaves the page. */
  async fill(who: Visitor): Promise<ReturnType<typeof formProblem>> {
    const problem = formProblem(who);
    if (problem || this.state.busy) return problem;
    this.who = { name: who.name.trim(), contact: who.contact.trim(), ...(who.guardian ? { guardian: true } : {}) };
    if (this.state.form === "person") await this.pass();
    else if (this.state.waiting) await this.answer(this.state.waiting);
    return null;
  }

  /** The form for a question can also go to a person straight away. */
  toPerson(): void {
    if (this.state.form === "ask") this.set({ form: "person", error: undefined });
  }
}
