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

// Every word of the Sticks landing (agent_sdk 1.25.0, app_type sticks), as
// the concept Ray approved draws it (artifact PDm9514Z16ypx8dk3oQQtq: "this
// is the best design"), with his comments on it built in: the Hire a Stick
// screen and the New hire card side by side in one row (not top to
// bottom), every screen from the app's own tour, and install buttons for
// Android and Windows from the newest release. Sticks is ROKCT's own product and app-only: there is nothing to
// sign up for on the web, so nothing here links to a login.
//
// The names and duties are the app's own (its Hire a Stick screen and the
// team its tour walks through). Tour steps are named by step id; the file
// behind each one is resolved in sticks-sources.ts.

import type { TourStep } from "./sticks-sources";

export const STICKS_SITE_NAME = "Sticks";

export const STICKS_META = {
  title: "Sticks · AI team members for your business",
  tagline: "AI team members for your business.",
  description:
    "Sticks are AI team members for your business. They do the work and ask you first. Get the app for Android and Windows.",
  keywords: ["AI team members", "AI employees", "AI assistant for small business", "Sticks app", "Android", "Windows"],
};

// The ad-style page (agent_sdk 1.35.0; Ray approved the renders on
// 2026-12-08, sticks-web docs/redesign-ad-style): every section is an ad
// frame - a flat colour block, one big line, one small line and a real
// Stick. The words below are the renders' (web_landing.dart).
/**
 * The header menu (Ray 2026-12-14, queue 65): "What a Stick does", "Asks" and
 * "How it works" sit under one "Product" menu so the top row stays short.
 */
export const STICKS_PRODUCT = {
  label: "Product",
  items: [
    { href: "/#does", label: "What a Stick does" },
    { href: "/#asks", label: "Asks" },
    { href: "/#how", label: "How it works" },
  ],
} as const;

export const STICKS_NAV = [
  { href: "/#pricing", label: "Pricing" },
  { href: "/funding", label: "Funding" },
] as const;

/** Blog lives in the footer, not the header (Ray 2026-12-14, queue 55: more header buttons cut things off). */
export const STICKS_FOOTER_LINKS = [{ href: "/blog", label: "Blog" }] as const;

export const STICKS_HEADER = {
  home: "Sticks home",
  sections: "Sections",
  theme: "Switch light or dark",
  getApp: "Get the app",
  /** Phones (queue 64): the shorter label. */
  getAppShort: "Get app",
  /** Phones (queue 64): the account button, and the hint shown by itself until it is used. */
  account: "Account",
  startHere: "Start here",
  /** The Get the app menu (Ray, 2026-12-08 proposal render). */
  menu: [
    { key: "android", title: "Android", sub: "The Sticks app for your phone" },
    { key: "windows", title: "Windows", sub: "The Sticks app for your PC" },
    { key: "chrome", title: "Teach a Stick", sub: "Chrome extension" },
  ],
  soon: "coming soon",
  footerGet: "Get the app on",
};

export const STICKS_DOWNLOAD = {
  android: "Download for Android",
  /** The phone label (queue 56): the full one ran off the button at phone width. */
  androidShort: "Android",
  windows: "Download for Windows",
  chrome: "Add to Chrome",
  soon: "Coming soon",
  soonNote: "The first release is on its way. Watch the releases page to hear when it lands.",
  watch: "Watch for the release",
  missing: "{platform} is coming soon",
};

export const STICKS_HERO = {
  title: "AI team members for your business.",
  lede: "They do the work. They ask you first.",
  sceneLabel: "Sticks jostle for the spot in front of the city. One wins it; a knocked coffee drips down the page.",
};

export const STICKS_PAIN = {
  title: "Still doing it all yourself?",
  body: "Invoices at midnight. Tenders on Sunday. Missed calls all week.",
};

export const STICKS_ASK_AD = {
  title: "Your Stick asks first.",
  body: "A new tender, an email, a call. Nothing goes out until you say yes.",
  card: {
    label: "An example ask: a new tender",
    kind: "New tender",
    title: "Office cleaning services",
    meta: ["Gauteng", "Closes 15 January"],
    decline: "Decline",
    accept: "Accept",
    /** After Accept: the Stick at work, as in the tenders ad. */
    working: "Working on: Office cleaning",
    steps: [
      "Bid or no bid: worth it",
      "Compliance documents checked",
      "Scoring matrix read",
      "SBD and MBD forms filled",
      "Price and points checked",
      "Answers written to score",
    ],
    /** Index of the step where the Stick asks to call the supplier. */
    callStep: 4,
    call: {
      ask: "Can I call Mokoena Supplies to confirm the price?",
      no: "Not now",
      yes: "Call",
      calling: "Calling Mokoena Supplies...",
      done: "Price confirmed: R18 400 a month.",
    },
  },
};

export const STICKS_RULES = {
  eyebrow: "The house rule",
  title: ["Sticks ask.", "They never take."],
  rules: [
    { icon: "user-forbid", title: "Never speaks as you", body: "A Stick works under its own name. It does not pretend to be the owner." },
    { icon: "key", title: "Never uses your account", body: "Your email, bank and logins stay yours. A Stick never signs in as you." },
    { icon: "hand-heart", title: "Nothing goes out until you say yes", body: "An email, a call, a shared file: each one waits on your answer." },
  ],
} as const;

export type StickKey = "thandi" | "tumi" | "kabelo" | "naledi" | "lindiwe" | "sipho";

export type RoleLook =
  | "secretary" | "tendersOfficer" | "accounts" | "sales" | "marketing" | "operations"
  | "care" | "hr" | "payroll" | "stock" | "books";

export const STICKS_MEET = {
  title: "Hire for the job.",
  body: "Pick a role, give it a name. It starts its shift.",
  badge: "Stick",
  cta: "Hire this Stick",
  /** The back of each card (it flips on hover, focus or tap). */
  weekTitle: "A normal week",
  roles: [
    { look: "secretary", role: "Secretary", duty: "Runs your diary and inbox, so nothing slips.",
      week: ["Keeps your calendar clear and on time", "Answers routine email in your name, with your yes", "Turns meetings into notes and tasks", "Chases what others owe you"] },
    { look: "tendersOfficer", role: "Tenders officer", duty: "Finds the tenders you can win and prepares the bid.",
      week: ["Watches every tender portal daily", "Ranks each one against your business", "Prepares compliant bid documents", "Never lets a closing date pass"] },
    { look: "accounts", role: "Accounts clerk", duty: "Gets you paid faster.",
      week: ["Invoices the moment work is done", "Follows up every unpaid invoice", "Reconciles payments as they land", "Shows you who owes what, every week"] },
    { look: "sales", role: "Sales rep", duty: "Turns enquiries into paying customers.",
      week: ["Replies to every lead within minutes", "Sends quotes for your approval", "Follows up until there is an answer", "Keeps your pipeline up to date"] },
    { look: "marketing", role: "Marketing", duty: "Keeps your business in front of customers.",
      week: ["Runs your social media all week", "Writes campaigns and emails to customers", "Prepares adverts for you to approve", "Reports what brought in business"] },
    { look: "operations", role: "Operations", duty: "Keeps the business running smoothly.",
      week: ["Runs checklists so nothing is missed", "Reorders before you run out", "Coordinates suppliers and deliveries", "Flags problems before they cost you"] },
    { look: "care", role: "Customer care", duty: "Looks after every customer, day and night.",
      week: ["Answers customers on email and chat", "Solves common problems on the spot", "Hands you only what needs you", "Checks back that every customer is happy"] },
    { look: "hr", role: "HR", duty: "Looks after your people and your paperwork.",
      week: ["Manages leave and attendance", "Prepares contracts for your signature", "Onboards new staff properly", "Keeps every staff file complete"] },
    { look: "payroll", role: "Payroll", duty: "Pays your people right, on time.",
      week: ["Collects hours and overtime", "Prepares payroll for your approval", "Sends every payslip", "Keeps you ahead of filing deadlines"] },
    { look: "stock", role: "Stock controller", duty: "Stops stock-outs and dead stock.",
      week: ["Tracks stock levels daily", "Warns you before anything runs out", "Prepares supplier orders", "Checks every delivery against the order"] },
    { look: "books", role: "Bookkeeper", duty: "Keeps your books clean and up to date.",
      week: ["Captures every bank transaction", "Categorises income and expenses", "Prepares month-end reports", "Has everything ready for your accountant"] },
  ] as { look: RoleLook; role: string; duty: string; week: string[] }[],
};

/** Pricing: the plans come live from the hub; only the words live here. */
/** Apps a Stick works with (Ray 2026-12-08): five real logos, then "plus {count} more".
 *  Logos are the brands' own marks (gilbarbara/logos, CC0) under public/apps/.
 *  `count` is the rest of the catalogue shown as "+count" (render approved by
 *  Ray 2026-12-11): today the integrations.sh total, 5,689. */
export const STICKS_APPS = {
  title: "Works with the apps you already use.",
  body: "Connect an app once. Every Stick on your team can use it, and asks you before anything leaves.",
  more: "plus {count} more",
  count: "5,689",
  apps: [
    { key: "gmail", name: "Gmail" },
    { key: "google-calendar", name: "Google Calendar" },
    { key: "xero", name: "Xero" },
    { key: "whatsapp", name: "WhatsApp" },
    { key: "slack", name: "Slack" },
  ] as { key: string; name: string }[],
};

/**
 * What's underneath (Ray 2026-12-19: "We need to show what we have underneath
 * that makes them not want to leave"). Know-how alone a business can find
 * anywhere; these are what a Stick works inside. Each line is checked against
 * the code: the Pulsar areas a Stick reaches (sticks-server pulsar-plugin-docs.ts),
 * its own login and the hiring line (stick-pulsar-accounts.ts, hiring.ts; Ray 2026-12-19: the chief
 * of staff takes on an HR Stick and HR hires as told; a Stick is employed like a person but takes no
 * leave and never calls in sick), the
 * owner's limits (approval-limits.ts), the South African role packs
 * (roles/*.md "## ZA", role-training.ts), the eTenders Submit lock
 * (tender-submit-lock.ts), and each Stick's own computer, jobs kept through a
 * restart and the morning brief (durable-jobs.ts, lead-stick.ts).
 */
export const STICKS_UNDER = {
  title: "Underneath, a whole business.",
  body: "Know-how is easy to find. A Stick works inside your company: its books, its team, its limits and its portals.",
  items: [
    { icon: "books", title: "Your books, not a chat", body: "Invoices, payments, stock, projects and customers sit in your own books. Sticks work in them under their own accounts." },
    { icon: "team", title: "A team with a chain of command", body: "Each Stick is employed like a person, with a role, a manager and its own login. The chief of staff takes on an HR Stick, and HR hires the rest as told." },
    { icon: "limits", title: "Limits you set once", body: "Choose how much a Stick may spend, refund or discount on its own. Above that, it asks you." },
    { icon: "za", title: "Trained for South Africa", body: "Roles know the SARS and CIPC dates and the rules behind VAT and PAYE, and they say no to what isn't lawful." },
    { icon: "tender", title: "Tenders, start to finish", body: "A Stick finds tenders on eTenders, prepares the bid and uploads the files. Submit opens only after you approve." },
    { icon: "clock", title: "Never on leave", body: "Every Stick has its own computer and never takes leave or calls in sick. Its jobs carry on through a restart, and you get a brief each morning." },
  ],
} as const;

export const STICKS_PRICING = {
  title: "Pricing.",
  body: "One plan for the whole team. As many Sticks as you need.",
  per: { Month: "a month", Year: "a year", Week: "a week", Day: "a day" } as Record<string, string>,
  trial: "{days}-day free trial",
  cta: "Start free trial",
  ctaFree: "Start free",
  storage: "{gb} GB for photos and files",
  tenders: "Finds and drafts tenders",
  shared: "Unlimited Sticks, one shared credit pool",
};

export const STICKS_FEED = {
  eyebrow: "The live feed",
  before: "See what every Stick is doing ",
  mark: "right now",
  after: ".",
  paragraphs: [
    "Open the app and the team is there: who is working, who is waiting on you, and who is off duty until the morning.",
    "When a Stick needs something from another Stick, it asks that Stick. When it needs you, it lands in your inbox.",
  ],
  checks: [
    "Every job a Stick works on is in Tasks, with what is still open",
    "Calls a Stick makes are logged with the script and the transcript",
    "A Friday report shows what each Stick finished this week",
  ],
  board: "Your team",
  live: "Live",
  boardLabel: "Example live feed",
  note: "A web demo of the feed, using the example team from the app.",
  team: [
    { stick: "tumi", name: "Tumi", state: "wait", label: "Waiting on you" },
    { stick: "thandi", name: "Thandi", state: "work", label: "Working" },
    { stick: "kabelo", name: "Kabelo", state: "wait", label: "Waiting on you" },
    { stick: "naledi", name: "Naledi", state: "off", label: "Off duty" },
  ] as { stick: StickKey; name: string; state: "work" | "wait" | "off"; label: string }[],
  events: [
    { stick: "tumi", name: "Tumi", role: "Tenders Officer", what: "Drafted the email for the Johannesburg bid pack", pill: "ask" },
    { stick: "thandi", name: "Thandi", role: "Secretary", what: "Held Wednesday morning for the Johannesburg closing" },
    { stick: "kabelo", name: "Kabelo", role: "Accounts Clerk", what: "Asked Thandi for the tender pricing", pill: "hand" },
    { stick: "thandi", name: "Thandi", role: "Secretary", what: "Took a message for you from Tumi: which bank statement to use", pill: "msg" },
    { stick: "kabelo", name: "Kabelo", role: "Accounts Clerk", what: "Wants to call Mokoena Builders about INV-0412", pill: "ask" },
    { stick: "tumi", name: "Tumi", role: "Tenders Officer", what: "Found two new tenders closing this month" },
    { stick: "naledi", name: "Naledi", role: "Sales Rep", what: "Clocked out and wrote the handover for tomorrow" },
    { stick: "thandi", name: "Thandi", role: "Secretary", what: "Booked the Eskom site visit" },
    { stick: "kabelo", name: "Kabelo", role: "Accounts Clerk", what: "Matched October invoices against the bank statement" },
    { stick: "tumi", name: "Tumi", role: "Tenders Officer", what: "Sent quote Q-0188 to Mokoena Builders after you said yes" },
  ] as { stick: StickKey; name: string; role: string; what: string; pill?: "ask" | "msg" | "hand" }[],
  pills: { ask: "Waiting on you", msg: "Message for you", hand: "Stick to Stick" },
};

export const STICKS_ASK = {
  eyebrow: "Asks",
  before: "You get the last word. ",
  mark: "Every time.",
  after: "",
  paragraphs: [
    "When work is about to leave the company, the Stick stops and asks. You see who asked for it, who did it, and exactly what will go out.",
    "One tap to send, change it, or say no. The app shows the same thing for calls and for sharing anything marked sensitive.",
  ],
  card: {
    tryIt: "Try it",
    chip: "Draft · email",
    title: "Tumi wants to send an email",
    due: "Answer by Friday, 10:00",
    chainLabel: "Kabelo asked, Tumi drafted, you decide",
    chain: [
      { stick: "kabelo" as StickKey, name: "Kabelo", did: "asked" },
      { stick: "tumi" as StickKey, name: "Tumi", did: "drafted" },
    ],
    you: { name: "You", did: "decide" },
    why: "Tumi drafted an email to the municipality with the bid pack, as Kabelo asked. Send it?",
    to: ["To", "bids@joburg.city"] as [string, string],
    subject: ["Subject", "Johannesburg ICT bid pack"] as [string, string],
    body: "Good day, please find our bid pack attached. Regards, Acme",
    attachment: "bid-pack.pdf",
    guard: "Nothing goes out until you answer. Tumi waits.",
    send: "Send",
    edit: "Edit",
    no: "Don't send",
    outcomes: {
      ok: "Sent. Tumi logs it on the task and tells Kabelo it went out.",
      ed: "You change the wording. Tumi sends your version, not the draft.",
      no: "Nothing is sent. Tumi tells Kabelo you said no and moves on.",
    },
    again: "Ask again",
  },
  screens: [
    { step: "sticks_ask", caption: "Real screen: an ask", alt: "App screen: a Stick asks before it acts, with what will go out", icon: "lock" },
    { step: "sticks_give", caption: "Real screen: give a task", alt: "App screen: give a Stick a task in plain words", icon: "phone" },
  ] as { step: TourStep; caption: string; alt: string; icon: "phone" | "call" | "lock" }[],
};

export const STICKS_BETWEEN = {
  eyebrow: "Who talks to whom",
  before: "It works like a front desk, ",
  mark: "not",
  after: " a stand-in.",
  body: "A Stick talks to you, or to another Stick. Messages for you are left with your Secretary, so you read them when it suits you.",
  lines: [
    { icon: "swap", title: "Stick to Stick", body: "Kabelo needs the tender pricing, so he asks Thandi. You can read every word.", never: false },
    { icon: "inbox", title: "Stick to you", body: "Questions and messages land in one inbox, or the Secretary holds them.", never: false },
    { icon: "spy", title: "Stick as you", body: "Never. No Stick signs your name or logs in as you.", never: true },
  ],
  screens: [
    { step: "sticks_talk", caption: "Real screen: Between Sticks", alt: "App screen: Between Sticks, the messages Sticks send each other" },
    { step: "sticks_inbox", caption: "Real screen: Inbox", alt: "App screen: Inbox, messages for you from your Sticks" },
  ] as { step: TourStep; caption: string; alt: string }[],
};

export const STICKS_GALLERY = {
  eyebrow: "Inside the app",
  title: "The whole office fits in your pocket.",
  body: "Every screen below is taken from the app as it is built today. Swipe to see more.",
  label: "App screens",
  screens: [
    { step: "sticks_team", title: "Your team", body: "Who is on shift and who is waiting on you." },
    { step: "sticks_tasks", title: "Tasks", body: "Every job, and what is still open." },
    { step: "sticks_stick", title: "One Stick", body: "What Thandi is doing now and what needs you." },
    { step: "sticks_calls", title: "Calls", body: "What your Sticks said on the phone." },
    { step: "sticks_report", title: "Friday report", body: "What each Stick finished this week." },
    { step: "sticks_profile", title: "Profile", body: "A Stick's role, shift and what it owns." },
    { step: "sticks_lock", title: "Lock", body: "Step away and the work stays private." },
    { step: "sticks_settings", title: "Settings", body: "What the lock screen shows, and how asks reach you." },
  ] as { step: TourStep; title: string; body: string }[],
};

export const STICKS_HOW = {
  title: "Three steps.",
  steps: [
    { title: "Get the app", body: "Android or Windows." },
    { title: "Hire a Stick", body: "A name and a role. Done." },
    { title: "Answer the asks", body: "It works. You say yes or no." },
  ],
};

/** The end card: the question, then the stickers pop on, "And more..." last. */
export const STICKS_END = {
  title: ["Wait...", "what else can", "a Stick do?"],
  label: "Some of the other jobs a Stick can do",
  more: "And more...",
  stickers: [
    { text: "Stock", tone: "green" },
    { text: "Email", tone: "red" },
    { text: "Projects", tone: "yellow" },
    { text: "Deliveries", tone: "blue" },
    { text: "HR", tone: "plum" },
    { text: "Quotes", tone: "white" },
    { text: "Calls", tone: "orange" },
    { text: "Bank statements", tone: "green" },
    { text: "CRM", tone: "red" },
    { text: "Reports", tone: "yellow" },
    { text: "Follow-ups", tone: "blue" },
    { text: "Scheduling", tone: "plum" },
    { text: "Payments", tone: "white" },
    { text: "Admin", tone: "orange" },
    { text: "Grants", tone: "green" },
    { text: "Sales", tone: "red" },
    { text: "Customer care", tone: "yellow" },
    { text: "Payroll", tone: "blue" },
    { text: "Cashier", tone: "plum" },
    { text: "Research", tone: "white" },
    { text: "Invoicing", tone: "orange" },
    { text: "Accounting", tone: "green" },
  ] as { text: string; tone: "green" | "red" | "yellow" | "blue" | "plum" | "white" | "orange" }[],
  plan: "One plan. As many Sticks as you need.",
};

export const STICKS_FOOTER = {
  /** The footer's last line is base's SiteCredit: "© <year> Sticks Platforms · Built with ♥ by CORTEX" (Ray, 2026-12-08). */
  siteName: "Sticks Platforms",
  site: "usesticks.com",
};

/** The feed's clock starts here (minutes after midnight) and steps a few minutes per event. */
export const FEED_START_MINUTES = 9 * 60 + 12;

export function feedTime(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** `{name}` placeholders filled from `values`; an unknown key is left as written. */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? values[key] : whole));
}

/**
 * Header Sign in and Sign up (Ray 2026-12-08: "give sticks web sign in buttons").
 * Real pages since queue item 54 (Ray 2026-12-14: Sign in goes to a sign-in
 * page, Sign up and every plan button to sign-up with the plan preselected):
 * auth_sdk's /login and /register in the Sticks frame (site-shell.tsx).
 */
export const STICKS_SIGN_IN = "/login";
export const STICKS_SIGN_UP = "/register";

/** Sign-up with a plan preselected (the register config's plan field reads ?plan=). */
export function planSignUpHref(plan: string): string {
  return `${STICKS_SIGN_UP}?plan=${encodeURIComponent(plan)}`;
}

/**
 * A role card's "Hire this Stick": sign-up with the role noted in ?role= (Ray 2026-12-14 and 2026-12-18: it opens
 * sign-up, which shows the plans, and only notes the role; it does not make a Stick in that role).
 */
export function roleSignUpHref(role: string): string {
  return `${STICKS_SIGN_UP}?role=${encodeURIComponent(role)}`;
}
