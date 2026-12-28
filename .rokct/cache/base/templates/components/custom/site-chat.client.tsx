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

"use client";

// The "Ask us" button and the sheet it opens (base_sdk 1.89.0; pictures approved by Ray on 2026-12-26: sticks/website-chat
// 1 to 5). ./landing/site-chat.ts says what this is and how a site gets one; ./landing/site-chat-desk.ts holds the chat.

import { usePathname } from "next/navigation";
import * as React from "react";

import type { SiteChatLink } from "@/components/custom/landing/site-chat";
import { chatShowsOn, type ChatState, sendToSite, SiteChatDesk } from "@/components/custom/landing/site-chat-desk";
import "./site-chat.css";

interface Props {
  business: string;
  greeting: string;
  note: string;
  link?: SiteChatLink;
  other?: SiteChatLink;
  pupils?: boolean;
}

interface Opened {
  on: boolean;
  name: string;
  head?: string;
  privacy?: string;
}

const KEPT_AS = "rk-site-chat";
const MOST = 600; // letters in a message, as the server takes them

function kept(): Pick<ChatState, "lines" | "chat" | "sent"> | undefined {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEPT_AS) ?? "null") as ChatState | null;
    return s?.chat && Array.isArray(s.lines) ? s : undefined;
  } catch {
    return undefined;
  }
}

/** A price stays on one line: "R 1 800" never breaks inside. */
const whole = (text: string) => text.replace(/\bR (?=\d)/g, "R\u00a0").replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0");

export function SiteChatClient(props: Props) {
  const path = usePathname() ?? "/";
  const [opened, setOpened] = React.useState<Opened | null>(null);
  const shows = chatShowsOn(path);

  // Is the chat on? One small answer from this site itself; no chat is made and no model is asked.
  React.useEffect(() => {
    if (!shows || opened) return;
    let gone = false;
    fetch("/site-chat")
      .then((r) => (r.ok ? r.json() : null))
      .then((o: Opened | null) => !gone && o?.on && setOpened(o))
      .catch(() => undefined);
    return () => {
      gone = true;
    };
  }, [shows, opened]);

  if (!shows || !opened) return null;
  return <Chat {...props} opened={opened} />;
}

function Chat({ business, greeting, note, link, other, pupils, opened }: Props & { opened: Opened }) {
  const [open, setOpen] = React.useState(false);
  const [state, setState] = React.useState<ChatState>({ lines: [] });
  const desk = React.useRef<SiteChatDesk | null>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const sheet = React.useRef<HTMLDivElement>(null);
  const field = React.useRef<HTMLTextAreaElement>(null);
  const end = React.useRef<HTMLDivElement>(null);
  const [typed, setTyped] = React.useState("");
  const [phone, setPhone] = React.useState(false); // there the sheet covers the page; on a wide screen the page stays in reach

  if (!desk.current && typeof window !== "undefined") {
    desk.current = new SiteChatDesk(sendToSite, setState, kept());
  }
  React.useEffect(() => {
    if (desk.current) setState(desk.current.state);
  }, []);
  React.useEffect(() => {
    if (!state.chat) return;
    try {
      sessionStorage.setItem(KEPT_AS, JSON.stringify(desk.current?.kept));
    } catch {
      // a browser that keeps nothing: the chat lives as long as this page
    }
  }, [state]);
  React.useEffect(() => {
    if (open) end.current?.scrollIntoView({ block: "end" });
  }, [open, state]);

  const shut = React.useCallback(() => setOpen(false), []);

  // Closed: the focus goes back to the button, once that is on the page again.
  const was = React.useRef(false);
  React.useEffect(() => {
    if (was.current && !open) button.current?.focus();
    was.current = open;
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    field.current?.focus({ preventScroll: true });
    const phone = window.matchMedia("(max-width: 639px)").matches;
    setPhone(phone);
    const before = document.documentElement.style.overflow;
    if (phone) document.documentElement.style.overflow = "hidden"; // the page behind the sheet stays where it is
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") return shut();
      if (e.key !== "Tab" || !phone || !sheet.current) return;
      const stops = [...sheet.current.querySelectorAll<HTMLElement>("button:not(:disabled),a[href],input,textarea")];
      const first = stops[0], last = stops[stops.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
      else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
    };
    document.addEventListener("keydown", keys);
    return () => {
      document.removeEventListener("keydown", keys);
      if (phone) document.documentElement.style.overflow = before;
    };
  }, [open, shut]);

  const name = opened.name;
  const ask = () => {
    if (!typed.trim()) return;
    void desk.current?.ask(typed);
    setTyped("");
  };
  const answered = state.lines.some((l) => l.who === "helper");

  return (
    <div className="rc-chat">
      <button ref={button} type="button" className="rc-button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} hidden={open}>
        <Bubble />
        Ask us
      </button>
      {open && (
        <>
          <div className="rc-shade" onClick={shut} aria-hidden />
          <div ref={sheet} className="rc-sheet" role="dialog" aria-modal={phone} aria-label={`Chat with ${name}, AI helper at ${business}`}>
            <header className="rc-top">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/site-chat/head/${opened.head || "care"}.svg`} alt="" width={46} height={46} />
              <div>
                <strong>{name}</strong>
                <span>AI helper at {business}</span>
              </div>
              <button type="button" className="rc-close" onClick={shut} aria-label="Close the chat">
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>
            <div className="rc-lines" role="log" aria-live="polite">
              <p className="rc-line">{greeting.replace("{name}", name)}</p>
              {state.lines.map((l, i) => (
                <p key={i} className={l.who === "visitor" ? "rc-line rc-mine" : "rc-line"}>
                  {whole(l.text)}
                </p>
              ))}
              {state.busy && !state.form && <p className="rc-line rc-thinking" aria-label={`${name} is answering`} />}
              {answered && link && !state.offer && !state.form && !state.sent && (
                <a className="rc-pill" href={link.href}>
                  {link.label}
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </a>
              )}
              {state.form && desk.current && (
                <WhoForm key={state.form} pupils={pupils} person={state.form === "person"} busy={state.busy} error={state.error} privacy={opened.privacy} onFill={(who) => desk.current!.fill(who)} />
              )}
              {state.offer && !state.form && (
                <section className="rc-card">
                  <h2>Send this chat to our team</h2>
                  <button type="button" className="rc-go" disabled={state.busy} onClick={() => void desk.current?.person()}>
                    Send it
                  </button>
                  {other && (
                    <a className="rc-other" href={other.href} target="_blank" rel="noopener noreferrer">
                      {other.label}
                    </a>
                  )}
                </section>
              )}
              {state.sent && (
                <p className="rc-line" data-sent>
                  {state.sent === "phone" ? "Thank you. A person will call you back." : state.sent === "email" ? "Thank you. A person will write to you by email." : "A person will read this too."}
                </p>
              )}
              {state.error && !state.form && (
                <p className="rc-error" role="alert">
                  {state.error}
                </p>
              )}
              <div ref={end} />
            </div>
            <footer className="rc-foot">
              {!state.form && !state.offer && !state.sent && (
                <button type="button" className="rc-pill" onClick={() => void desk.current?.person()} disabled={state.busy}>
                  Talk to a person
                </button>
              )}
              <div className="rc-field">
                <textarea
                  ref={field}
                  rows={1}
                  value={typed}
                  maxLength={MOST}
                  placeholder="Ask a question"
                  aria-label="Ask a question"
                  onChange={(e) => setTyped(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      ask();
                    }
                  }}
                />
                <button type="button" onClick={ask} aria-label="Send" disabled={state.busy || state.form === "ask"}>
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <path d="M4 5l17 7-17 7 3-7zM7 12h7" />
                  </svg>
                </button>
              </div>
              <small>{note}</small>
            </footer>
          </div>
        </>
      )}
    </div>
  );
}

/** Who is asking: a name, and an email address or a phone number. Checked in the page and on the server, never by a model. */
function WhoForm({ pupils, person, busy, error, privacy, onFill }: { pupils?: boolean; person: boolean; busy?: boolean; error?: string; privacy?: string; onFill: (who: { name: string; contact: string; guardian?: boolean }) => Promise<{ field: string; says: string } | null> }) {
  const [pupil, setPupil] = React.useState<boolean | null>(null);
  const [name, setName] = React.useState("");
  const [contact, setContact] = React.useState("");
  const [wrong, setWrong] = React.useState<{ field: string; says: string } | null>(null);
  const id = React.useId();
  const guardian = pupils === true && pupil === true;
  const ready = !pupils || pupil !== null;
  const label = { name: guardian ? "A parent's or guardian's name" : "Your name", contact: guardian ? "Their email or phone number" : "Your email or phone number" };
  return (
    <form
      className="rc-card"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void onFill({ name, contact, guardian }).then(setWrong);
      }}
    >
      <h2>{pupils ? "Who is asking?" : "Where can we reach you?"}</h2>
      {pupils && (
        <div className="rc-either" role="radiogroup" aria-label="Who is asking?">
          {[false, true].map((is) => (
            <button key={String(is)} type="button" role="radio" aria-checked={pupil === is} onClick={() => (setPupil(is), setName(""), setContact(""), setWrong(null))}>
              {is ? "I'm a pupil" : "I'm an adult"}
            </button>
          ))}
        </div>
      )}
      {ready && (
        <>
          <input value={name} onChange={(e) => (setName(e.target.value), setWrong(null))} placeholder={label.name} aria-label={label.name} autoComplete={guardian ? "off" : "name"} maxLength={80} aria-invalid={wrong?.field === "name"} aria-describedby={wrong ? `${id}-wrong` : undefined} />
          <input value={contact} onChange={(e) => (setContact(e.target.value), setWrong(null))} placeholder={label.contact} aria-label={label.contact} autoComplete={guardian ? "off" : "email"} inputMode="email" autoCapitalize="none" maxLength={140} aria-invalid={wrong?.field === "contact"} aria-describedby={wrong ? `${id}-wrong` : undefined} />
          {(wrong || error) && (
            <p id={`${id}-wrong`} className="rc-error" role="alert">
              {wrong?.says ?? error}
            </p>
          )}
          <button type="submit" className="rc-go" disabled={busy} data-busy={busy || undefined}>
            {person ? "Send it to a person" : "Get my answer"}
          </button>
          <p className="rc-why">
            {guardian
              ? "We only write to your parent or guardian, about your question. No adverts unless they say yes."
              : "We use this to answer you and follow up. No adverts unless you say yes."}
            {privacy && (
              <a href={privacy} target="_blank" rel="noopener">
                {guardian ? "How we use these details" : "How we use your details"}
              </a>
            )}
          </p>
        </>
      )}
    </form>
  );
}

function Bubble() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M8 20v-3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-6z" />
      <path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" />
    </svg>
  );
}
