# Changelog

## 1.54.1

* usesticks.com/download/android and /download/windows no longer promise a code by email at the app's sign-in: since agent_sdk (Dart) 1.260.0 it asks for the email and the password at once. Built by Claude Duet.

## 1.54.0

* App_type sticks registers usesticks.com's chat, off until the owner switches it on in the Sticks app (Ray 2026-12-26: "Chat is needed for my businesses. Sticks, cortex, Polaris and supacharge", "Yes, build it"). What the Stick may say is what the page says, read from the page's own words and prices. Needs base_sdk 1.89.0. Built by Claude Duet.

## 1.53.0

* usesticks.com, the pages for work by hand: a line of a list with a tick of its own (`work-tick` in `work/work.css`), steps that stand above a long list on a phone (`work-side is-first`) and a card whose rest opens at a press (`work-open`), for erp_sdk's lists from another system (agent queue item 1082). Built by Claude Duet.

## 1.52.0

* usesticks.com, what the pages for work by hand are made of: `work/ask.tsx` (a form from a list of boxes, a photo among them, and a record's steps with what each asks first), `work/when.ts` (days and times in words), `work/place.ts` (what the address asks for; it came out of erp_sdk) and `tell` in `work/result.ts` (agent queue items 346, 347 and 896; Ray 2026-12-27: "Yes"). `WorkFind` without `search` draws only the ways to narrow a list. Built by Claude Duet.

## 1.51.1

* /funding: taking off a filter (its chip or Clear) and Apply work at the first press, also in Afrikaans. They asked for the address people see, which two routes draw, so Next asked twice. The address in the browser stays the one people see (agent queue item 556). Built by Claude Duet.

## 1.51.0

* usesticks.com can fetch its app screens while it is built and serve them as plain files (Ray 2026-12-26: "Why don't those pictures not fetch during build and keep as files not in memory?", "Do them all"). `scripts/sticks-screens-fetch.mjs`, run from sticks-web's npm `prebuild`, writes `public/screens/`: the same addresses and the same pictures as before. Built by Claude Duet.

## 1.50.2

* The small spinners (pressed buttons, uploads, finding your location, the "working" marks on the public pages) shimmer instead, in the colour of the text beside them (Ray 2026-12-22: "no spinners, shimmers only"). Uses `ShimmerMark` from base. Built by Claude Duet.

## Next version

usesticks.com's build no longer stops when git still tidies the temporary clone of the app screens while it is being taken away: git is told not to tidy, and a folder that won't go is only said. On 28 December 2026 the first try of a build stopped on that, with its pictures ready. Built by Claude Duet.

usesticks.com shows the app screens of the newest tour only (Ray 2026-12-28: "why didn't it fetch new ones if really new ones are created in sticks repo"). A page the tour no longer visits is left out, a drawing that failed gives the screenshot of the same tour, the build says from which tour its pictures are and whether the app is a version further, and each picture's address changes with the picture, so a browser that kept the last one asks for the new one. The page reads what the build fetched (`public/screens/index.json`) and no longer asks GitHub. RokctAI/sticks starts the rebuild after each tour that made new pictures. Rebuild the website for it; no server part. Built by Claude Duet.

usesticks.com/download/android and /download/windows are pages now, and every Get the app button opens them (agent queue item 1167). They have the download, and say beforehand what the phone or computer is going to ask about a file from outside its store, and what to press. On an iPhone the page says that there is no iPhone app yet; on the wrong device it says where to open it. The file itself is /download/<platform>/file. Built by Claude Duet.

usesticks.com sign-up: a Country box, set to where the visitor is and theirs to change. The country decides the business's money, clock and VAT, and which law its Sticks go by. Nobody was asked before, so every business was made as a South African one, in rand. The money comes with the country (`agent-sign-up-countries.ts`, held against the hub's own lists by `subscriptions/pulsar/cmds_tests/test_sign_up_countries.py`), not from the price list, which names the plans' currency where it knows no rate, as for Kenya's shilling. Rebuild the website for it; no server part.

usesticks.com sign-up: the hub is told which texts were accepted, each with its day ("privacy 2026-12-26, terms 2026-12-26"), read on the site's server from the texts that /legal shows at that moment (queue item 1098; with control's `fleet/pulsar/lib/accepted_terms.py`, which writes down who and when). Nothing on the page changes. A hub that doesn't know the word yet leaves it out. Built by Claude Duet.

usesticks.com: its own Terms, Privacy policy and agreement on customers' data at /legal (Ray 2026-12-26: "Give sticks legal docs too"). The pages are corporate_sdk's (1.8.3, its Sticks block), the texts are this SDK's (`templates/sticks/data/legal/`), the frame is this site's (`legal-frame.tsx`). Terms and Privacy stand at the foot of every page, and the sign-up says under its button that both are accepted. Built by Claude Duet.

usesticks.com says what a plan's price is in rand and how many AI credits it has (queue items 687 and 772; Ray 2026-12-23: "Yes, build all three"). Under the plan box at the sign-up, for a visitor whose page shows another currency and for a business: "7 days free, then R 447/pm, paid in rand." On the plan cards, once credits count: "750 credits a month, shared by all". Needs `credits_a_month` and `trial_credits` in the hub's plan list (control). Built by Claude Duet.

usesticks.com: a business whose plan isn't paid sees "Pay again" on every page of its own, and what it can still do: read everything and make 2 quotes (agent queue item 815; Ray 2026-12-23: "let them continue do quotes but can't do invoice so they can't convert"). "Export your data" is a page of its own: it warns, the owner types the business's name, and the account closes a week later. New offers the quotes that are left and says that an invoice waits until they pay, on a phone too. The home says that the Sticks have stopped, and a question of theirs can't be answered until then.

usesticks.com/card for somebody who pays again says what they get, once AI credits count: "Pro, R447 for a full month. You start with 630 credits today, and 750 every month after." (Ray 2026-12-23: "Yes, use these words"). What was used since the payment was missed is out of the first number, and nothing before the payment speaks of a minus: the credits page leaves that line out too while a payment is late. Goes live with the credit limits (core #2125, control #411). Built by Claude Duet.

usesticks.com: a business's owner buys a pack of credits on the website too (Ray 2026-12-23: "Yes, prepare them"). Credits used on the home opens `/handson/credits`: what is left, when the plan brings new ones, and the packs with their prices. Pay goes to PayFast's page and back to `/credits/paid`, which goes on to the credits, or, for someone who came from the app, says to go back to it. When the credits are used up the home's large card says so first, with Top up on it. While no pack is on sale (the hub's settings, item 538) nothing offers one. A business whose credits aren't counted sees none of it. One `post-to.ts` now opens PayFast for the sign-up, the card page and packs. Built by Claude Duet.

usesticks.com sign-up (Ray 2026-12-23: "Yes, build all three"; queue items 407, 552, 665; with control #421). The emailed-code step wears the Sticks theme (`sticks-email-code-step.tsx`): one box for the code, a line about spam after a minute, "Either code works" after a new code, and "Use another email" for somebody who mistyped theirs (only where the hub says it can). A name that another business has is a question with "Go on with this name", no refusal. Somebody who comes back reads that the plan starts today and what it costs, with "Go to payment". The words for refusals that the hub no longer gives are gone with their Afrikaans (also items 401 and 409). Built by Claude Duet.

usesticks.com/funding and rokct.ai's search: a funder that closed (marked INACTIVE in the public list) is no longer shown, in the list, in the search or on a page of its own (queue item 964). Built by Claude.

usesticks.com: the Sticks in their v2 look, as in the app (Ray 2026-12-26: "Nextjs will need update too", "Hero and cards"). The opening is the app's new one: he, in v2, walks in, puts a hand on the coffee Stick's back, looks at her and walks her off; her own cup falls and spills. The role cards, the round heads, the funding pages and the share picture wear v2 (`stick-v2.tsx`, `splash-man.tsx`, ported from the app). Signed in, the chief of staff wears it and every other Stick is drawn as it starts. v1's waving arms and the old ball heads are gone. Built by Claude Duet.

usesticks.com: People, in the menu of a business's owner on Team or Ultra (queue item 514, Ray 2026-12-23: "I hope also site have this"). The same page as the Sticks app's: who can sign in and which Stick each one works with, "Add a person" with a link by email, an invite that can be taken back, and taking a person off after a question. Somebody who isn't the owner has no such row, and the page says why. It needs core's `pulsar/business_people.py`; the Sticks' names need `botName` in the engine's `/internal/assignments/mine`, and without it the line stays out. English and Afrikaans. Built by Claude Duet.

usesticks.com/join: the page the link of somebody an owner adds opens (queue item 514, Ray's "Yes" of 2026-12-23 to the picture). It shows the business and the email, asks a name and a password, and signs them in. A link that was used, taken back or is older than 7 days says so. The steps and calls are auth_sdk's; merge its page and core's `pulsar/business_people.py` first. English and Afrikaans. Built by Claude Duet.

usesticks.com, signed in: whoever runs the platform has their own business's pages again (Customers, Quotes, Invoices, Products, Your business, Tasks), in the menu, in "Search anything" and by address. Since the move to the one site (2026-12-24 08:22) they sign in outside every business; the menu left those pages out and the server answered "not found". The pages now name the business they manage first, Sticks Platforms (`own-space.ts`, the server's `X-Pulsar-Space`), and the server checks as before that they manage it. And after a save no page shows the thing as it was: the pages kept for half a minute are thrown away (a task opened right after its note was changed still showed the old note, since the pages answer at once, 2026-12-24). Built by Claude Duet.

usesticks.com, the signed-in pages in a new look (Ray 2026-12-23: "this dash is not modern", "do moden ui ux"; 2026-12-24: "Renders are fine", "its use is not smooth", "Start now"). The menu has a picture beside each page, the number of things that wait there, and "Search anything" on top (also with / or Ctrl K), which opens a page, starts something new or looks in a list. On a phone a bar at the bottom does the same. Home greets, says how many things wait, and shows them in one card; a question with one or two plain answers is answered there. Every figure stands in one strip. The lists look for what is typed while it is typed. A page is fetched when the mouse or a finger comes near its link, and a page that answers within 90 ms opens with no shimmer in between. The menu's foot names the business (`api.platform.spaces`, its address until the name comes), and "Sticks Platforms" for the people who run the platform ("company that runs it must be known as sticks platforms"). Built by Claude Duet.

usesticks.com, the signed-in pages: a page opened from the menu and left again with the browser's Back, or a record that was changed and saved, stayed on its shimmer (since 2026-12-24 07:54, found by the business pages' test). The press that opened the other page is forgotten once that page is there, and a page that never comes gives the old one back after 12 seconds. Built by Claude Duet.

usesticks.com/register: a second refused try on the same page broke it in newer browsers, because their scroll call answers with a promise that React then called as the clean-up. The effect hands nothing back now (found with the same fault on the Errors page, Ray 2026-12-24). Built by Claude Duet.

usesticks.com, the signed-in pages (Ray 2026-12-23, using them). They wear the public pages' own header without its buttons: the wordmark, which opens their home, the light/dark switch, the language and Sign out ("header should be same as when logout", "also no theme switch"; 2026-12-24: "When I said same header I didn't mean use same buttons"). On a phone its menu holds the person's pages. A business's address stands at the top of the menu; who runs the platform sees only the wordmark ("if its name of platform write sticks like when outside with country code and no icon"), the email at its foot. The scrollbar is the public pages' too ("not there"), also in the menu, which scrolls by itself on a low window. A page that is pressed, in the menu or by any other link, is marked and shimmers at once ("opening each page kinda slow"), and who is signed in is read once a page, not several times. Built by Claude Duet.

usesticks.com, a tender or grant that a Stick found (Ray 2026-12-23: "tender offer in site is not good"). The large card said only the buyer's number, in letters that filled the screen. It now says what the work is, with who asks and when it closes in lines and the number small; the page behind Answer the same, and then asks "Should I take it on?". The words come from the public list (`app/handson/tender-find.ts`, `tender-words.ts`). Any long question is set smaller, and a date like 2027-01-08 reads 8 Jan 2027. Built by Claude Duet.

usesticks.com/funding: regret letters, names of bidders, awards, cancellations and longer validity periods are not in the list of open tenders any more (`isNotice`; 65 of 1,650 on 2026-12-23). Their own pages still open. Built by Claude Duet.

usesticks.com/blog in dark mode: a post's title and summary are dark on their white card, so they can be read. They took the page's light ink before. The light theme looks the same (queue item 382). Built by Claude Duet.

usesticks.com in dark mode (queue item 435): the box where a Stick offers help on a tender, grant or funder's page can be read. It is white in both themes, but its words and its Decline button took the page's light ink. It now keeps the light theme's ink and paper, and so does a plan's button in Pricing, which was nearly white on a white card; the "Show all" arrow on a funding card has its ring back, and "A normal week" on the back of the grey role card can be read. The light theme looks the same. Built by Claude Duet.

usesticks.com: people can write to us at help@ (Ray 2026-12-22: "Use help@", item 408). The address is under each message of a sign-up that went wrong, on the page after PayFast and in the home page's footer. Ray 2026-12-23: "Can email be protected?" So the address is never in the page we send or as one piece in its scripts, where programs that collect addresses for spam look: base_sdk 1.82.0's `HiddenEmail` puts it together in the browser, as a link that opens a mail. Without scripts it reads "help at usesticks.com". Compose this version only with that base_sdk. Built by Claude Duet.

usesticks.com: the email addresses on a tender's page (contact, how to submit, venue), in a blog post and in the landing page's mail card are hidden from the programs that collect them for spam (Ray 2026-12-23: "Hide emails everywhere then so all sites have it hidden to bots"). People see them as before. Needs base_sdk 1.82.0. The funding search on rokct.ai no longer sends a tender's contact along. Built by Claude Duet.

usesticks.com: somebody whose plan is no longer paid (a refused card, a cancelled plan) pays again (queue item 498). usesticks.com/card takes a second kind of link: it shows the plan and its price, and the button takes that at PayFast and starts a new monthly payment in place of the old one. The signed-in pages of such a business carry a line with "Pay again" above the page. The hub gives the link with the plan (`pay_url`, subscriptions SDK; control fleet `lib/pay_again.py`), so merge this first and the hub's part after it. English and Afrikaans.

usesticks.com: the parts that a business's own pages are drawn with (`app/handson/work`: heading, search, list, state, facts, form look, shimmers) and "Do it yourself" on a business's home, with one press to a new customer, quote, invoice or task. Each SDK says what it offers in its own menu line (`add`), so nothing shows for an SDK that isn't on the plan (Ray 2026-12-23: "if their sticks credit is finished how will they do things manually?").

usesticks.com: somebody whose plan is no longer paid (a refused card, a cancelled plan) pays again (queue item 498). usesticks.com/card takes a second kind of link: it shows the plan and its price, and the button takes that at PayFast and starts a new monthly payment in place of the old one. The signed-in pages of such a business carry a line with "Pay again" above the page. The hub gives the link with the plan (`pay_url`, subscriptions SDK; control fleet `lib/pay_again.py`), so merge this first and the hub's part after it. English and Afrikaans.

usesticks.com shows and sells plans by the year (Ray 2026-12-23: "i dont see annual prices"). Monthly or Yearly stands above the plan cards; the month shows first and its cards are unchanged. A yearly card has the hub's yearly price, "12 months for the price of 9" worked out from the hub's own two prices, and a button that opens sign-up on that plan. The sign-up plan list has the same plans by the year under its own heading, "Pro, yearly" where only names show. Not before control #408 (the yearly prices) is live. Also: "7-day free trial" and the storage line on the cards are in Afrikaans now. Built by Claude Duet.

usesticks.com, signing up and in (agent queue item 569). After the emailed code a person who isn't signed in yet reads "Your account is ready" with a Log in button, and one who is goes to their pages; before, the paid way ended on the front page without a word, and the way with a free coupon stood empty. The sign-in page says "Too many tries. Wait a few minutes, then try again." or "We can't sign you in right now. Try again in a few minutes." when nobody said the password is wrong (needs auth_sdk with `unanswered`). The sign-up page's prices are a minute old at most, because PayFast asks the server's price next; the front page keeps its hour. A price over a thousand reads "R 1 800" on the server and in every browser, so the page is no longer drawn twice. Built by Claude Duet.

usesticks.com: no Chrome button until the Teach a Stick extension has its page in the Chrome store (Ray 2026-12-23: "in site chrome button is taking me to repo while extension doesnt exist yet"). On the sign-in and sign-up pages it led to the release page of our code; on the other pages it was drawn grey. It is off the home page's row and the Get the app menu; an old /download/chrome link opens the home page. When the extension is out, its address goes in `CHROME_STORE_URL` (`sticks-sources.ts`) and every button comes back. Built by Claude Duet.

usesticks.com: a monthly price reads "US$20/pm", in English and Afrikaans, and the price and "/pm" stay on one row at every width (Ray 2026-12-22: "the a month is sometimes two rows. just use "/pm""). On the home page's plan cards, in the sign-up plan list, on the card page and in the home page's example call. When the dearest plan's price doesn't fit its card, all the cards' prices get a little smaller together. No price changed. Built by Claude Duet.

usesticks.com sign-up: a refused sign-up says so (queue item 396). The hub refuses in two ways, with an error or with a "failed" answer; the first showed "Tenant Provisioning failed" and the second went on to the email code step with no code coming. The form now shows, above the button, that it didn't go through, the reason and what to do next, in English and Afrikaans, and keeps what was typed (`agent-sign-up-refusal.ts`). Someone who stops on PayFast's page finds the form as they left it, without the password (`agent-held-form.ts`). The page PayFast sends people back to has the site's header and the Sticks theme (`sticks-paid-signup.tsx`, only in the Sticks block: PayFast sends nobody anywhere else, so the old page is gone). It says "Payment received" only once it was. When the account takes longer it says that we have the payment, that nobody has to sign up or pay again and that we email them when it is ready (queue item 391 on the hub), and it takes them on if it is ready while they wait. `SIGN_UP_HELP_EMAIL` there is empty until Ray picks an address (item 408). The hub is called through one helper that keeps its words (`agent-hub-call.ts`). Built by Claude Duet.

usesticks.com: the signed-in home shows what waits for the person (queue item 480; Ray 2026-12-22, on the picture: "Build it"). One large card with the question a Stick asks and an Answer button, small cards with one figure each, and on Ray's own the platform's part, which comes from the SDK whose job it is through one line in `app/handson/home-parts.ts`. A figure that nothing can give leaves its card out. It replaces the home with a card per page; the menu has those pages. Answer opens `/handson/answer`: the question in full, the email or bid that would go out, the answers, and the others that wait. A question that needs a password or a card is only answered in the app. The Sticks server is read with the person's own sign-in (`app/handson/engine.ts`), and its session never reaches the browser. Needs sticks-server's `/internal/home` and `/internal/waiting` and, for a business's sales, pay_sdk's `api.erp.home_sales`; until they are live those cards are left out. Pictures and end-to-end checks of the signed-in pages: `.rokct/tools/signed_in_pages`. Built by Claude Duet.

usesticks.com: a signed-in person's own pages at /handson, in the Sticks block (Ray 2026-12-22: "usesticks.com is frontend", "It's not only for me though it's for me and tenants"). A frame with a menu, a home and Sign out. The people who run the platform see the platform's pages; a business sees only the pages of the SDKs its plan gives it, never a platform page. The pages come from the SDK whose job each one is: an SDK adds one line to `app/handson/sidebar-client.tsx` (`{ href, label }`) and its page is in the menu. The Sticks sign-in page now asks for the code after the password where the platform wants one (auth_sdk's own step). Needs the auth_sdk that installs `app/(auth)/platform-staff.ts` and `components/custom/two-factor-step.tsx`. The public pages are unchanged. Built by Claude Duet.

usesticks.com's signed-in pages wear the Sticks theme (Ray 2026-12-22: "Sticks theme"): its colours and faces moved into one file, `components/custom/sticks-theme.css`, which the public pages and the signed-in pages both use; green, amber and red are only for how something is doing. On phones the public header is one line: the wordmark, Get app and a burger menu with Pricing, Funding, Sign in, Sign up (with "Start here" beside it) and the language, so nothing covers Funding any more; the wide header is unchanged. The Afrikaans download button is short like the English one ("Kry toep"). Built by Claude Duet.

The six rokct-* landing sections and the opportunities finder that the corporate page replaced on 21 November are gone (queue item 376). No site drew them. Built by Claude Duet.

usesticks.com "Forgot password?" works (queue item 446): it opened an unfinished page. In the Sticks look of the sign-in beside it: type your email, get a 6-digit code, type it with a new password, sign in. The steps and calls are auth_sdk's (`app/(auth)/forgot-password/use-password-reset.ts`, so it needs the auth_sdk that has them); the Sticks block brings its own `forgot-password-view.tsx` and the Afrikaans words. Built by Claude Duet.

rokct.ai as a corporate website only: a new `app_type.corporate` block (`"common": false`) that installs just the one-company page, its header, words, divisions, fonts and link preview. No chat, sign-up, plans or hub calls (Ray 2026-12-22: "rokct.ai is a corporate website"). Other shells are unchanged. Built by Claude Duet.

The announcement card on the signed-in pages counts from the right moment, not two hours early (queue item 550). Uses base_sdk 1.84.0's `storedMoment`, so base goes first. Built by Claude Duet.
usesticks.com/funding: after "Show more" a "New" line, the Sticks chat's own, shows where the new cards start (Ray 2026-12-23: "that new marker we already have in sticks chat but let it disapear"). It fades after six seconds, its row stays so that no card moves, and it goes to the newest cards with each press. It never shows to someone who opens or shares a longer address. In Afrikaans it says Nuut (`funding-new.client.tsx`). Built by Claude Duet.

usesticks.com/funding: "Show more" keeps your place (Ray 2026-12-22: "if they come below why it takes me to top of the list?"). The cards you were looking at don't move and the new ones follow, on tenders, grants and equity funders; "Show less" keeps the buttons under your finger, with the list's first cards above them. The cause: two routes draw /funding behind one address and Next in the browser doesn't know it, so it asked twice and the second time scrolled whatever the link says; in Afrikaans the first press did nothing. A press now asks for the route that draws the longer list, and the address stays the one people see (`funding-more.client.tsx`, `funding-place.ts`). With no script the link lands where the new cards start. If the page takes a moment, the pressed button shimmers. Built by Claude Duet.

## 1.50.1

usesticks.com What's underneath: the team card now says the chief of staff takes on an HR Stick and HR hires the rest as told, and that each Stick is employed like a person. The last card is Never on leave: a Stick never takes leave or calls in sick, keeps its jobs through a restart and briefs you each morning. English and Afrikaans.

## 1.50.0

usesticks.com/landing no longer shows the old generic page (the STICKS wordmark, "Everything is a chat away" and a Chrome Web Store link). It now sends visitors to the Sticks home page at /. Uses base_sdk 1.75.0's landing-redirect registry (needs base_sdk >= 1.75.0). Built by Claude Duet.

## 1.49.0

usesticks.com: a What's underneath frame after the apps and before How it works. Six cards on what a Stick works inside: the business's own books, its team, the limits the owner sets, South African role rules, tenders on eTenders with Submit locked until the owner approves, and each Stick's own computer. English and Afrikaans.

## 1.48.0

usesticks.com/card: someone who signed up with a coupon and saved no card can add one. The hub emails them a link 3 days before their free time ends and on the last day. The page shows their plan, its price and the first charge day; Save my card sends them to PayFast's own payment page, where nothing is charged now and the first charge is the day after the free time. If the free time has already ended, saving the card brings their Sticks back. /card/done thanks them after PayFast.

## 1.47.0

usesticks.com sign-up: an optional Coupon code. Under Password, "Have a coupon?" opens the box, and a `usesticks.com/register?coupon=CODE` link opens it already filled. The hub checks the code: a coupon from the super admin gives free access to its plans for its number of days, and by default asks for no card.

## 1.46.1

usesticks.com sign-up: the Company name box no longer shrinks while you type in it. On desktop the box you are typing in gets the wider part of its row, on either side. In Business sign-up the Plan dropdown shows the plan's name only, so Company name has room; in Personal sign-up Plan keeps its price and fills the row.

## 1.46.0

usesticks.com /funding: the default view (no filter, first six of each list) is built once and served from Next's cache for an hour, instead of being drawn again on every visit. Filters, "Show more" and Afrikaans visits are drawn by a second route, app/funding/filtered, which the site's next.config.mjs sends /funding to, so the address, the links and the look stay the same. Needs the sticks-web rewrite in the same deploy.

## 1.45.8

usesticks.com role cards: "Hire this Stick" opens sign-up with the role noted in the address (`/register?role=Secretary`), instead of jumping to the end card. Sign-up shows the plans. The role is only noted; giving the lead Stick that role is still to come.

## 1.45.7

usesticks.com home page: the end card no longer shows its own download row, so at the bottom of the page the downloads are only the footer's Android and Windows icons (Ray: "Download should be in footer only at bottom"). The hero's download buttons stay.

## 1.45.6

usesticks.com: the plans and price-rates cache is warmed when the site starts, so the first visitor after a deploy is not slow.

## 1.45.5

usesticks.com: the hub's plans and price rates are cached in the site (stale-while-revalidate, an hour), so pages no longer wait on the hub each view.

## 1.45.4

usesticks.com sign-up on desktop: hero-size Sign up on the left, the form on the right; phone unchanged.

## 1.45.3

usesticks.com sign-up only accepts a Sticks plan: any other plan name sent to the form is refused on the server before the hub is asked to make a tenant.

## 1.45.2

The usesticks.com sign-up plan dropdown shows prices in the same currency as the homepage Pricing (same rates and conversion).

## 1.45.1

usesticks.com `/register` reads the plans with prices on the server, so the Plan dropdown is filled when the page arrives instead of sitting on "Loading plans…".

## 1.45.0

usesticks.com `/login` and `/register` match Ray's approved renders: the Sticks block's own login and register views (no card, page-title heading, Business | Personal pill, Plan dropdown with prices, one Name field, Create account).

## 1.44.2

- Sticks header: the Product menu opens on mouse hover (Ray 2026-12-15); touch and keyboard still open it by click.

## 1.44.1

`agent-register-provision.ts` types `profileType` as `"business" | "life"`, as `ProvisionInput` needs; the sticks-web build stopped on it.

## 1.44.0

usesticks.com sign-in and sign-up (queue item 54; Ray 2026-12-14, renders
`site-register-business.png` and `site-register-personal.png` approved).
Header Sign in goes to `/login`, Sign up to `/register`, and each plan button
to `/register?plan=<plan>`, which starts with that plan selected. The Sticks
block installs its own `site-shell.tsx` (Sticks header and look around
auth_sdk's card), `sticks-register-config.ts` (Business or Personal, Business
selected; Personal hides the company name and names the workspace after the
person; the plan as a dropdown; the email code step) and
`sticks-register-provision.ts`, plus the rokct.ai register files it reuses.
Needs auth_sdk >= 1.18.0 composed in sticks-web.

## 1.43.6
- Sticks header: a Pricing link (to #pricing) on desktop and the phone row (af: Pryse).
- Sticks download row on phones: Android (the phone's own) is the full button; Windows and Chrome are footer-style icons on the same row. Desktop unchanged.

## 1.43.5
- Sticks pricing converts plan prices in the browser from the same visitor country as the wordmark's code (edge code, else time zone), with hub rates for every placed country. A cached page no longer shows dollars to South African visitors.

## 1.43.4
- Sticks pricing keeps the last good plan list when the hub is restarting (fetch fails or comes back empty), so a hub deploy no longer hides the section until the next hourly refresh.

## 1.43.3
- Sticks pricing: type the hub's base_currency field (1.43.2 failed the site type check).

## 1.43.2
- Sticks pricing: the hub's rates run from ZAR, so USD plan amounts are now turned into the visitor's currency through the hub's USD rate (a $20 plan shows about R349 in South Africa, not R20).

## 1.43.0
- Sticks /blog now uses the blog SDK (Ray 2026-12-13): posts are Blog rows on the hub (title, short description, cover image, body), read through api.blog.get_blogs and api.blog.get_blog_details. The Markdown-files reader and blog-markdown.tsx are gone.

## 1.42.0
- Sticks site blog (Ray 2026-12-12): usesticks.com/blog lists posts newest first and /blog/<slug> shows one. Posts are Markdown files in RokctAI/sticks-web blog/ (front matter: title, date, summary, author, optional cover image; draft: true or a future date hides one), picked up within the hour with no deploy. "Blog" sits after Funding in the header (desktop and phone).

## 1.41.3
- Sticks /funding (Ray 2026-12-11): the offer is now "Finding is free. A Stick bids for you." (grants: applies for you); the help list says what your Stick does once you accept.

## 1.41.2
- Sticks apps row: the five logos load eagerly (no lazy loading), so they show with the section instead of popping in late (Ray 2026-12-11: "loads slow").

## 1.41.1
- Sticks role cards: every waving hand is now drawn like the HR card's (Ray 2026-12-11: "this is the right hand"): the hand dot with three short fingers fanned straight up, mirrored on the left arm, in place of fingers spread along the forearm (which read as a V on the Sales rep card).

## 1.41.0
- Sticks landing apps section (Ray 2026-12-11, render approved): "Works with the apps you already use." on blue, the five real logos in overlapping circles, then "+5,689" (integrations.sh total) as plain text. Placed before How it works.

## 1.40.6
- Sticks landing ask card: bids@joburg.city in place of bids@joburg.example (Ray 2026-12-11).

## 1.40.5
- Sticks landing, apps section groundwork (Ray 2026-12-11: build everything but the screen while the render waits): five real app logos (Gmail, Google Calendar, Xero, WhatsApp, Slack; gilbarbara/logos, CC0) installed to public/apps/, STICKS_APPS copy in the landing config, and its Afrikaans. Nothing draws them yet.

## 1.40.4
- Sticks /funding cards (Ray 2026-12-10): tender number stays on one line and ends with … when too long (full number on the tender page).

## 1.40.3
- Sticks /funding cards (Ray 2026-12-10): closing date on its own line on every card, as "Closes 10 Dec" (year only when not this year).

## 1.40.2
- Sticks /funding (Ray 2026-12-10): tenders and grants without a closing date are no longer listed; only ones whose closing date has not passed show. Equity (no closing dates) unchanged.

## 1.40.1
- Sticks /funding (Ray 2026-12-10): filter fields readable in dark mode; Apply, chips and Clear update the page in place (no full reload, scroll kept, other lists' filters kept); stock tender openings ("Appointment of a service provider for the") shown small above the headline so the card says what it is for.

## 1.40.0
- Web sign-up asks business or life first (two cards, Ray's render 2026-12-10). Life hides industry and company name; the account is named after the person, industry Personal, and profile_type goes to the hub (control#314). Needs auth_sdk >= 1.18.0.

## 1.39.3
- Sticks landing (Ray 2026-12-09): Musina replaced with Johannesburg in every language; missing Afrikaans strings added (tender card steps and call, header Funding/Sign in/Sign up, pricing lines); ask card's To/Subject labels no longer collide and its buttons wrap instead of overflowing.

## 1.39.2
- Sticks /funding: filters per list (search, province/country, category/stage), kept across Show more/less. Hero Share button with a totals picture (/funding/card).

## 1.39.1
- Sticks /funding: offer waits for a scroll or 20s; Accept opens a "What a Stick does" section with Try a Stick (sign-up); back link spacing; tighter hero top so the pills show.

## 1.39.0
- rokct.ai is a corporate site (Ray 2026-12-08): the header loses "Start with ROKCT" and, through base_sdk 1.73.0's `auth: false`, the Log in / Sign up pair. The corporate page loses its Opportunities band and header anchor (the pages live at usesticks.com/funding); Investors is now 04. The unused corp_opps_* strings are gone.

## 1.38.0
- Sticks landing pricing (Ray 2026-12-08, render approved): the hub's own monthly plans via control:get_subscription_plans (category rokct), converted with control:get_pricing_metadata for the visitor's country (rand in South Africa, USD otherwise); cards list storage, tenders and team logins; buttons go to platform.usesticks.com/signup?plan=. Country code superscript on the Sticks wordmark, as rokct.ai draws it. No new files.

## 1.37.6
- Sticks /funding: "Show less" beside "Show more"; hero "don't." underlined in red pen (Ray).

## 1.37.5
- Sticks /funding item pages: "← All funding" back link at the top and under Share (Ray: no way back from #share).

## 1.37.4
- Sticks site header: Funding link, Sign in and Sign up (hub); Stick offer Accept goes to Sign up. Ray approved render 2026-12-08.

## 1.37.3
- Sticks /funding: a Stick offers help on each opportunity page after the visitor reaches the documents or reads for 20s; Accept goes to the app download.

## 1.37.2

* fix(funding): no link to where an opportunity was found (Ray, 2026-12-08). A tender page links only to its documents; the "Open the source" button is gone. A grant shows "Apply for this grant" (its application link), and an equity funder shows "Visit the funder" (its website). A funder's LinkedIn is no longer a link, and a briefing's Teams link shows as text.

## 1.37.1

* fix(opportunities): /funding and rokct.ai's landing search read the public RokctAI/opportunities feed (published/api) straight from GitHub. The backend read (control:get_public_opportunities) is removed with no fallback: it lived only in the frozen Frappe module, and its sync is down, so /funding showed 6 tenders instead of about 1,950. tenders.json is over Next's 2 MB fetch cache, so each kind is kept in server memory for an hour. search() filters the feed by title, so the /api/opportunities/search fallback is no longer called from here.

## 1.37.0

* feat(sticks): usesticks.com/funding, the public opportunities pages (Ray, 2026-12-08: moved from rokct.ai to the Sticks site; renders approved the same day). Every open tender, grant and equity funder, free to browse, with the green "Hours of checking. Or none." pitch. Each list shows 6 cards, then "Show 12 more · N left" through the address (?tenders=18), so the page stays short and needs no script.
* Cards lead with what the opportunity is about (the feed's `about`, else a title that says something, else category and place), never the bare tender number; the number sits beside "Tender" in the card's top row. Equity cards show stage, industry and country.
* /funding/<kind>/<slug>: one opportunity with its facts (closing, briefing and Teams link, where, contact, how to submit, e-submission, validity), every document, the source link and the share card.
* /funding/<kind>/<slug>/card: a 1080x1080 share picture in the app's share card look (Montserrat Black, the tender Stick holding a folder that says TENDER, GRANT or FUNDING). It is also the page's Open Graph image. Share opens the device's own share list with the picture and the link to its page on usesticks.com together; else the link; else it copies the link.
* rokct.ai no longer has opportunity pages: app/opportunities is removed, and its landing search and corporate links go to usesticks.com/funding. lib/agent-opportunity-cards.ts: opportunityHref is /funding/..., new FUNDING_SITE, fundingUrl, aboutOf and isReferenceOnly; summaries carry about and reference; bidHref is removed (it only served the removed tender page).
* downloadHref moves from sticks-landing.tsx to sticks-sources.ts so the funding pages share it.

## 1.36.4

* Close TenderAccept: the closing brace was lost when #1038 merged, so sticks-landing.client.tsx did not parse and sticks-web could not build.

## 1.36.3

* Install gallery-scroll.client.tsx (added in #1034 but missing from the manifest), so sticks-landing.tsx's import resolves and composed sites build.

## 1.36.2

* The site credit's heart is base's red breathing heart (Ray, 2026-12-08: all sites use base's Built with ♥ by CORTEX). The footer no longer passes its own heartClassName or tints the heart. Needs base_sdk >= 1.72.0.

## 1.36.0

* Sticks hero splash: the app's login_hero.dart scene, ported line by line (real steps, the push, the cup flying and spilling). Plays once, rests with the newcomer in the spot and the pusher beside it.
* Hero download buttons stay on one row, and the line under them is gone (the buttons name the platforms).
* Hero adds "Add to Chrome" (/download/chrome): the Teach a Stick extension zip from the Sticks release. Until a release carries teach-a-stick-vX.zip it shows Coming soon.
* Header Get the app opens a menu (Android, Windows, Teach a Stick) with the platforms' own logos; the footer carries round app links.

## 1.35.0

* feat(sticks): the ad-style usesticks.com home page (Ray approved the
  renders on 2026-12-08, sticks-web `docs/redesign-ad-style`). Every section
  is an ad frame: a flat colour block (paper, alert red, working green,
  waiting yellow, ink), one big Montserrat Black line, one small Nunito Bold
  line and a real Stick. New hero "AI team members for your business.", the
  pain, the tender ask, Hire for the job with six whole Sticks, the kept
  feature frames (live feed, Try an ask, Between Sticks, Inside the app,
  the house rule), Three steps and the "Wait... what else can a Stick do?"
  end card whose stickers pop on once.
* feat(sticks): the app's splash coffee scene in the hero, ported to SVG
  (`SplashScene`, whole Sticks from `stick_figure.dart` as `StickBody`). It
  plays once, about 1.8 s, and settles with the coffee stain left, so the
  Site shots gate sees a still first screen; reduced motion shows the
  settled frame.
* feat(sticks): the EN | AF toggle in the header (base_sdk
  `components/custom/language-toggle.tsx`, now in the block's `requires`).
* fix(sticks): no maker credit in the footer ("© 2026 Sticks" and
  usesticks.com); every download still goes through `/download/<platform>`,
  including the "Watch for the release" link; the gallery leaves out a step
  the tour no longer captures instead of drawing a broken picture.
* chore(sticks): the crowd pictures are removed.

## 1.34.0

* fix(sticks): the header's Get the app downloads for the visitor's device
  (Ray 2026-12-07): Android gets the release APK, Windows the installer,
  anything else scrolls to the download section as before.
* fix(sticks): every download button goes through `/download/<platform>`
  (new `app/download` route, a 302 to the newest release file), so the
  page never shows the GitHub link, like Supacharge.

## 1.33.0

* chore(chat): no chat saving in the shell (Ray 2026-12-07). The chat route
  no longer saves, reads or deletes chats in Postgres, `/chat/<id>` opens
  with no stored history, and the `/api/history` routes and the unused
  `app/actions/ai/onboarding.ts` are removed. Chats and onboarding live in
  the shared Sticks engine. Pairs with auth_sdk 1.16.0.

## 1.32.0

* feat(register): paid-plan web sign-ups pay with PayFast first (Ray 2026-11-27:
  pay before onboarding). The provisioner sends the visitor to the hub's PayFast
  checkout and keeps a claim cookie; the new `register/paid` return page waits
  for the hub to confirm, then shows the email PIN step. Needs control (payfast)
  and auth_sdk nextjs 1.14.0.

# Changelog

## 1.31.2

* the platform address is now `platform.usesticks.com` (was `platform.rokct.ai`); no other behaviour change.

## 1.31.1

* fix: the corporate page links Sticks at https://usesticks.com (was sticks-web.vercel.app). `landing/corp-links.ts` also names `STICKS_PLATFORM_URL` = https://platform.usesticks.com (Ray 2026-11-27).

## 1.31.0

* The ROK chat callers of the deleted Frappe AI are gone (Ray 2026-11-22). The chat route answers only through the agent host; tenant and hub chat say "Chat is available in Sticks". Chat summaries, the session roll and the archive on `/` are removed with `api/summarize`. `PlanBuilderService.chatWithRok`, `AiTaskService` (dispatch_ai_task, get_ai_result), `MemoryService.semanticSearch` and `getAvailableModels` are deleted; the memory page searches by module only.

## 1.30.0

* feat: rokct.ai is the corporate home of one technology company (Ray, 2026-11-21). `components/custom/rokct-corporate.tsx` is the one page section: divisions, the Rokct platform, products (TenderAssist, Rokct Pay, Supacharge, Sticks), Opportunities as a free public way in (links to `/opportunities`, no chat needed), and investors. It replaces the seven rokct-* sections and pricing in the registry. Their files stay installed but are now unused. The header anchors follow.
* feat: the division hider. `landing/rokct-divisions.ts` lists a division only when a card in the shell's `divisions/` folder names it. Cards arrive the way Cortex Media showcase cards do: each division repo carries `.rokct/division.json`, and RokctAI/shared-workflows `division-announce.yml` opens a PR that copies it into the registry.
* All words are trkeys `agent.corp_*`, in English and Afrikaans. Dark mode uses the rk tokens. Motion is transform and opacity only, and off under reduced motion.

## 1.29.0

* feat(auth): the hub's email PIN at sign-up (Ray 2026-11-22, approved pin3 renders). The register page gains a "Verify your email" step: a tenant sign-up's onboarding session (control provision_new_tenant's onboarding_token) is kept in an httpOnly cookie, and the step checks the emailed 6-digit code through control:onboarding_verify_pin, with "Send a new code" (control:onboarding_resend_pin) shown from the start and a one-minute wait after each send. No hub session (a Service plan) and the step passes through. Afrikaans phrases added. Needs control#272.
* feat(hub): the hub theme in one place, components/custom/hub/hub-theme.css with the HubTheme wrapper: the Sticks tokens and faces (Ray: platform.usesticks.com takes the Sticks theme). Used by the PIN step and by subscriptions_sdk's feature switches screen.

## 1.28.0

* feat(i18n): the rokct.ai and Sticks landing pages read in Afrikaans when the visitor picks AF (Ray, 2026-11-21). Visible text goes through base_sdk 1.66.0's `tx()`, and 490 phrases of Afrikaans ship in `app/lib/i18n/sdk/agent.json` under `af.__phrases`. The Sticks block ships its own phrase book, `app/lib/i18n/sdk/sticks.json`. The Afrikaans is machine-drafted and needs a skim by a fluent speaker. Floor: base_sdk >= 1.66.0.

## 1.27.1

* style: landing sections rise and fade in as they scroll into view (CSS
  scroll-driven, no JS, off under reduced motion).

## 1.27.0

* feat(i18n): 127 hardcoded screen labels, headings, buttons,
  placeholders and empty-state lines in 34 files now go through
  `t("agent.<key>")` from `@/app/lib/i18n`. The copy ships in
  `app/lib/i18n/sdk/agent.json` (English and Afrikaans), which the host's
  compose step registers (RokctAI_frontend#229).

## 1.26.3

* style: landing opportunities and funding search drop spinners and pulse, pricing buttons press at 0.97, named transition properties (Ray, 2026-11-14). Style only.

## 1.26.2

rokct.ai auth links (Ray, 2026-11-11: "this blue link create an account").

* "Create an account", "Sign in" and "Forgot password?" on login and register
  no longer use the indigo `--rk-accent`: in light they are ink text on a
  brand-yellow underline bar (the landing's `.rk-hl`), in dark brand-yellow
  text. Hover and keyboard focus fill the yellow behind the text, focus adds
  an ink outline. Scoped to `.ra-root .ra-card` in rokct-auth.css.

## 1.26.1

rokct.ai login on phone (Ray, 2026-11-11: "rectify", 390px).

* Below 768px the brand panel is hidden: it stacked under the card, after
  the Sign In button, and repeated the card's greeting. The card's heading
  is the only greeting on phone; 768px and up keep the panel beside the card.
* The login card heading reads "Welcome to ROKCT" (the site's wordmark), not
  auth_sdk's "Welcome to Rokct": the shell draws its own heading
  (`ROKCT_AUTH_COPY.loginCard`) and hides auth_sdk's on the login page only.
* Tighter card: auth_sdk's form `pt-8` is dropped inside the card (it doubled
  the card's padding above "Email"), and on phone the card and page padding
  shrink.

## 1.26.0

* **Register subtitle.** The register card's subtitle reads "Create your
  <PLATFORM_NAME> account" (Ray, 2026-11-09) in place of "Join thousands of
  companies using <PLATFORM_NAME>": `copy.subtitle` in
  `components/custom/auth/agent-register-config.ts`.
* **rokct.ai login and register.** Ray: every app shell gets its own design
  for register and login (the pattern hosting_sdk 1.21.0 set for Cortex).
  agent_sdk, RokctAI_frontend's home SDK, installs its own
  `components/custom/site-shell.tsx` over auth_sdk's default (auth_sdk >=
  1.12.0's SiteShell seam): login, register and forgot-password carry the
  landing's root class (`RK_ROOT_CLASS`: `rokct-landing.css` and the
  Bricolage Grotesque, Instrument Sans and JetBrains Mono variables), draw
  base's header as the landing does, and set a brand panel beside the card.
  The footer stays the shell's own, drawn by its root layout. The mark above
  the card is the landing header's yellow tile (`RK_MARK`).
* `components/custom/agent-auth/` holds the panel copy, read from the
  landing's `RK_HERO` (the headline, the lede and the three promises under
  the hero), and its scoped CSS, which gives the card the landing's panel,
  fields and yellow pill button, light and dark. Presentation only:
  auth_sdk's views, actions and fields are untouched. The Sticks block
  (`"common": false`) does not get it.
* Tests: `tests/test_rokct_auth.py`.

## 1.25.0

New `app_type.sticks` block, with `"common": false`.

* agent_sdk is the home SDK of the Sticks website (RokctAI/sticks-web,
  app_type `sticks`). Sticks is ROKCT's own product: people use it in the
  Sticks app (RokctAI/sticks), and the website only explains it and links
  the app's downloads (Ray, 2026-10-11: Next.js is the landing shell only;
  no new sticks SDK, the AI lives in agent_sdk).
* `"common": false` (The-Rokct-Protocol's Next.js installer, the persona
  opt-out added for this block) keeps this manifest's top level - rokct.ai's
  chat, register flow and opportunities, which need `db/`, auth_sdk and a
  backend - out of that shell. Every other shell composes exactly as
  before: the top level is untouched.
* The block installs `templates/sticks/`:
  * `app/page.tsx`: the landing the approved concept draws (artifact
    PDm9514Z16ypx8dk3oQQtq), section for section, with Montserrat and
    Nunito: the header (logo to `/`, light/dark switch, Get the app), the
    crowd of Sticks with the orange ring round the only one looking up,
    the house rule, Meet your Sticks with the Hire a Stick screen and the
    New hire card in one row, the live feed, the ask you can try, Between
    Sticks, the app gallery, how it works, the closing call to action and
    the footer credit (base's SiteCredit: `© 2026 Sticks · Built with ♥ by
    ROKCT`, the heart read as "love"). No wordmark closes the page; icons
    are Remixicon only.
  * The concept's colours (Ray, 2026-11-02: "i never said being black and
    white means removing highligh colors or sticks colors and designs"):
    black and white is the base - the concept's warm paper and ink, and
    its ink-marked words - and its highlights stay on top: the orange ring
    and the orange Start here and Try it tags, the gold, teal and purple
    feed pills, green ticks and on-shift dots, gold waiting dots, the red
    never line and footer heart, Tumi's green cap and the Sticks' coloured
    shirts. The crowd is the concept's own picture,
    `public/sticks/crowd-light.webp` and `crowd-dark.webp`, swapped with
    the theme.
  * Every phone screen is the app's guided-tour capture on GitHub, matched
    by step id (`sticks-sources.ts`), never a copy committed here, with a
    light and a dark capture swapped with the theme once the tour commits
    `marketing/tour/screenshots-dark/` (a step with no dark capture shows
    its light one). `SCREEN_RENDERS` in `sticks-sources.ts` is the one
    place to switch a screen to an SVG render drawn from the app (Ray's
    choice, 2026-11-01) once those renders work.
  * The download buttons link the newest RokctAI/sticks release's
    `app-vX.apk` (never the debug APK) and `sticks-windows-setup-vX.exe`
    only when the release carries them; no release is a "Coming soon"
    state, and an unreadable API opens the releases page. Both reads are
    cached for an hour.
  * The scrollbar is ink on paper in both themes; the Back to top
    button (base_sdk >= 1.56.0's registry) is an ink pill; the site
    metadata and favicon are the Sticks mark's. `prefers-reduced-motion`
    stops the feed, the pulse and every transition.
* Tests: `tests/test_sticks_landing.py` (the block, its files and its rules)
  and `tests/sticks-landing.test.mts` (release assets, tour screens by step
  id, the copy helpers) under node.

## 1.24.0

rokct.ai's landing is the redesign Ray approved on 2026-11-01: "Everything
is a chat away." No base_sdk change: everything goes through base's
page-sections, header-menu, hero-copy and network-strip registries, and one
stylesheet scoped to the landing root.

New installs: `rokct-hero`, `rokct-platform`, `rokct-funding` and
`rokct-closing` (each an entry and its `.client.tsx`), `rokct-how`,
`rokct-plans`, and under `components/custom/landing/`
`rokct-landing-content.ts`, `rokct-landing-classes.ts`, `rokct-ui.tsx`,
`rokct-landing.css`, `rokct-fonts.ts` and `fonts/rokct/`. Removed installs:
`floating-nav`, `chat-section`, `logos`, `social-section`,
`all-features-section`, `workflow-section`, `copied-pricing`,
`faq-section`, `testimonials-section` (with their `.client.tsx`),
`landing/agent-hero-form.tsx`, `landing/agent-logos.ts` and
`landing/agent-card-row.ts`. New `requires`: `app/(auth)/register/page.tsx`.

* The page, top to bottom: the hero (the rotating headline, two calls to
  action and a sample conversation with ROK that plays five scenarios and
  answers a tapped chip), "One platform. Every desk in the business." (six
  tabs), "You ask. ROK does the work. You stay in charge." with its
  diagram, "A day's work, on one screen." (eleven pictures and an "Ask for
  what isn't shown." card), the funding band (the registry's counts and
  the real opportunities finder, which moves here from the hero), the
  plans ladder with the live plan cards under it when the backend has
  plans (`pricing`, now order 45 with the `prices` anchor), "Your company,
  at your own address.", "Wherever you work.", the FAQ and "Ask ROK
  anything."
* All Merlin-era material is gone: the `social` and `features` blocks of
  `agent-landing-config.ts` (which now holds only the plan cards' words),
  the "Use OpenAI o1" chat card, the Chrome Web Store badge and header
  button, the client logos marquee, the testimonials and the feature grid.
  No client showcase, no browser-extension card.
* Header: the five in-page links (Ask ROK, Platform, How it works,
  Funding, Plans) are anchors resolved against the sections' `meta.nav`;
  one action, "Start with ROKCT", to `/register`. The brand keeps base's
  collapse (1500ms), the chevron, the nav that fades after the collapse
  and returns on hover or scroll, and the country code from
  `getBrandingSync()` in the same superscript size as the live site; the
  mark is the redesign's yellow R tile (`public/landing/agent/rk-mark.svg`).
  On a first visit, with no branding cache yet, the code comes from the
  visitor's time zone for the countries the platform serves.
* `agent-hero-copy.ts` empties base's hero frame (no badges, no trust
  line); the frame itself is hidden by `rokct-landing.css`.
* The network strip is drawn nowhere on rokct.ai (`placement: { landing:
  "none", footer: false }`); the sites stay declared.
* The eleven 1.23.0 pictures and the compare deck's three are replaced by
  the redesign's eleven `rk-*.svg` drawings.
* Faces: Bricolage Grotesque, Instrument Sans and JetBrains Mono, bundled
  through `next/font/local` (latin subsets, SIL OFL 1.1, `OFL.txt`
  beside them); nothing is fetched from a font host.
* Icons are Remixicon only. Motion respects `prefers-reduced-motion`, and
  the page reads in full without scripts.

## 1.23.0

New install: `templates/public/landing/agent` -> `public/landing/agent`.

* rokct.ai's landing pictures are our own (Ray, 2026-11-01: "we can have
  our own"). Every picture in `agent-landing-config.ts` was hot-linked from
  Merlin AI's CDN (`cdn.getmerlin.in`), which answers
  `cross-origin-resource-policy: same-origin`, so browsers refused all of
  them and every card showed a broken image. They now come from the
  shell's own `/landing/agent/`:
  * the social cards and the "All that... and more" cards use eleven
    pictures drawn in code for this page (mail, social, video, poster,
    knowledge, diagram, code, reasoning, research, summary, transcript), in
    rokct.ai's ink, yellow and indigo with Remixicon glyphs. No screenshot
    of a site running on the platform is used: those sites are clients,
    not showcase material (Ray, 2026-11-01: "dont show off platforms
    running on rokct. they are shown as clients");
  * the compare deck uses `platform.svg`, `others.svg` and
    `others-pro.svg`; its rows no longer show other companies' logos (a
    row without an icon draws the check disc);
  * the testimonials draw each author's initial instead of an avatar
    picture.
* The chat section's four cards (`chat-section.client.tsx`) no longer
  hot-link stock photos from images.unsplash.com: all four use the drawn
  pictures.
* The network strip draws juvo platforms as its wordmark. Its glyphs were
  hot-linked from juvo.app, which browsers block cross-origin
  (`ERR_BLOCKED_BY_ORB`), and no copy of Juvo's mark is held in our
  repositories to serve locally.
* The header menu no longer draws Affiliate or Teams: both routes answer
  404 and no host or SDK installs them. The `features.affiliate` and
  `features.teams` dictionary keys stay; put the links back in the release
  that installs the pages.

## 1.22.1

* Icons move to Remixicon (`.rokct/decision_log.md`, "Icon package
  standard"): every `lucide-react` and `@radix-ui/react-icons` icon is now the matching
  `@remixicon/react` component and the manifest's deps carry
  `"@remixicon/react": "^4.6.0"` in place of `lucide-react` and `@radix-ui/react-icons`. Icons only.

## 1.22.0

* An open tender's page offers **Bid with TenderAssist** ("TenderAssist,
  your tender officer on demand."). It links to
  `/register?next=<the tender page>` (`bidHref`), so a visitor who has to
  sign up first comes back to the same tender, and one already signed in
  goes straight back. That return needs auth_sdk 1.9.0; with an older
  auth_sdk they land on the home page. Grants, equity and closed tenders
  are unchanged.

## 1.21.1

* Equity opportunity pages (rokct.ai/opportunities/equity/<slug>) no longer
  redirect to /opportunities. Nearly every `01_equity/*.md` card opens with
  a `---` line, which `parseCard` treated as the end of the card, so it read
  no title.
* The opportunity pages now load through `OpportunityPublicService`
  (`app/services/public/opportunities.ts`), the loader the landing search
  already uses: the backend (`control:get_public_opportunities`, which reads
  `published/api/<kind>.json`) first, GitHub's `published/api` only as its
  fallback. New `rows(type)` and `bySlug(type, slug)` (the backend's slug
  filter) serve the pages; the separate raw-GitHub loader in
  `lib/agent-opportunity-cards.ts` is gone. A slug resolves only to its
  published row (`cardForSlug`), never to a markdown card; unknown slugs
  still redirect (307) to /opportunities and closed rows keep their closed
  notice. `parseCard`, `cardPath` and their tests are removed; nothing else
  used them.

## 1.21.0

New installs: app/opportunities and lib/agent-opportunity-cards.ts.

* rokct.ai/opportunities/<grants|tenders|equity>/<slug>, the links the
  landing search already builds, now render instead of 404ing. The pages
  are built on the server from the public RokctAI/opportunities repo, read
  from raw.githubusercontent.com with no auth and cached for an hour
  (`revalidate = 3600`); no client call is made. Tenders resolve by the
  `03_tenders/<slug>/` folder, equity by the `01_equity/<slug>.md` stem and
  grants by the `02_grants/<slug>.md` stem, falling back to the
  `grants.json` row.
* A known slug shows its card (Quick Stats, Eligibility, Description, How
  to Apply, Audit & Status) with the apply button on the page. One whose
  deadline has passed says "This closed on <date>" and lists the open
  ones of its kind under it. Any other link redirects to the new
  /opportunities listing.

## 1.20.1

* The register flow's country and currency lookup rides the platform
  gateway. `resolveRegisterLocale` raw-fetched the control site's
  `/api/method/control.control.api.subscription.get_pricing_metadata`,
  bypassing `rokct.platform.api`. It now calls
  `platformCall("control:get_pricing_metadata", { country }, { baseUrl,
  requireAuth: false })`, the guest-allowed cmd control already registers
  in `hooks.py` `override_whitelisted_methods`. A failed read still keeps
  the input country and USD. `PRICING_METADATA_PATH` is replaced by
  `PRICING_METADATA_CMD`.

## 1.20.0

Requires base_sdk >= 1.40.0 and auth_sdk >= 1.7.0 as before, and the host's
db/queries.ts from RokctAI_frontend #186 (`deleteChatById({ id, userId })`,
`saveChat` filtered on `userId`). New install: lib/agent-chat-messages.ts.

* The web chat speaks AI SDK 6. The manifest pins ai 6.0.44 and
  @ai-sdk/react ^3.0.71, but chat.tsx, multimodal-input.tsx and the chat
  route were written against AI SDK 4 (`input`, `handleSubmit`, `append`,
  `isLoading`, `initialMessages`, `m.content`, the `0:"..."` text stream).
  chat.tsx now drives `useChat` through a `DefaultChatTransport` and
  `sendMessage`; the route reads UIMessage `parts` and answers with
  `createUIMessageStreamResponse`. lib/agent-chat-messages.ts converts the
  stored (4-style) history rows, which the history table keeps, to and
  from UIMessages. The flight and task cards send through the chat's own
  `sendMessage` instead of a second `useChat`.
* New chats open. `/` redirects to `/chat/<uuid>`, and chat/[id] 404'd when
  the id had no row yet; it now renders an empty chat. Someone else's chat
  is still a 404.
* The chat route checks the chat's owner (`getChatById`) before any save or
  delete, and passes `userId` to `deleteChatById`, so one user can no
  longer overwrite or delete another's chat by id.
* A chat is deleted only after its summary is saved: the 20-message
  roll-over, the onboarding roll-over and the root page's archive.
* The roll-over no longer repeats on every later turn. The new session
  starts from the summary plus the last turn, the route saves only that
  turn under the new id and names it in a `data-session` stream part, and
  the chat moves to it (URL included) instead of putting the old id back.
* Errors are errors. A quota, seat or plan refusal (403 from the bridge) is
  a 403 to the browser, detected by status rather than by matching
  "Quota Exceeded"; a bridge `status: "error"` reply or a failed call is a
  502, and neither is saved into the history as the assistant's answer.
* The Paperclip hop no longer sends the latest user message twice.
* Attachments: `chat_with_rok` takes no files, so the attach menu is
  switched off (`ATTACHMENTS_ENABLED`, upload code kept) and a files-only
  turn names its files instead of failing with a 400.
* multimodal-input.tsx's `submitForm` has complete `useCallback` deps and a
  late classify-intent answer no longer overwrites a newer one.
* `/api/ai/classify-intent` requires a session.
* Review follow-ups: the chat follows a roll-over as soon as the stream
  names the new session, so stopping mid-answer no longer strands the old
  id; an empty summary does not roll; a failed chat lookup is a 503, not
  "no chat"; a 403's reason is read from `message`/`exception` or parsed
  out of `_server_messages`; only the daily quota refusal (marked
  `X-Rok-Refusal: quota`) sends the user to the offline flow, while seat
  and plan refusals just show their line; "New session" starts a new chat
  id instead of overwriting the stored chat.

## 1.19.4

Requires base_sdk >= 1.40.0 and auth_sdk >= 1.7.0 as before. No install,
integration or floor changes.

* Tenant-plan sign-up works. `provisionNewTenant`
  (app/(auth)/agent-register-helpers.ts) never sent `password`, a required
  argument of `control:provision_new_tenant`, so every tenant-plan
  registration failed with a missing-argument TypeError. It now sends the
  password the visitor registered with, as `provisionServiceSubscription`
  already did.

## 1.19.3

* fix(chat): the control-user session summary is read from `sumRes.message.summary`. ControlBaseService keeps the Frappe `{message}` envelope, so the summary was always empty and the archived chat lost its memory.

## 1.19.2

Requires base_sdk >= 1.40.0 and auth_sdk >= 1.7.0 as before. No install,
integration or floor changes. Ships with agent/frappe's manifest: the control
site is recomposed and redeployed with the two new `control:` keys before or
with the host re-pin to this version.

* The control-site summary reaches its handler. `app/(chat)/api/chat/route.ts`
  (twice), `app/(chat)/api/summarize/route.ts` and `app/(chat)/page.tsx` sent
  the control site `control.api.summarize_chat_session`, a dotted per-method
  alias. `ControlBaseService.call` posts `{cmd, payload}` to the platform
  gateway, and on a control site the gateway routes only a verbatim
  `control:<name>` key (the rule control/hooks.py states above its
  `override_whitelisted_methods`, and base's platform-gateway.ts repeats), so
  the call never reached `summarize_chat_session` however the manifest spelt
  it. The four sites now send `control:summarize_chat_session`, the form the
  tender module's `control:get_tender_detail` and this SDK's own
  `control:log_frontend_error` (1.19.0) already use. agent/frappe's manifest
  registers `control:chat_with_rok` and `control:summarize_chat_session`
  under `app_type.control.hooks.whitelisted_methods`, pointing at the same
  `{app_name}.agent.control.api.chat.*` handlers as the existing
  `control.api.*` and `control.control.api.*` keys; those dotted keys stay as
  legacy aliases and nothing is removed. `TestGatewayCalls` now holds that no
  template hands the control client a dotted `control.api.` cmd, that every
  `control:` literal under templates/ is a key agent/frappe's manifest or a
  named sibling module registers, and that each of this SDK's `control:` keys
  resolves to the same whitelisted handler as its legacy alias.
* `control:chat_with_rok` has no caller in this SDK. The host's
  `app/services/control/onboarding.ts` still sends
  `control.api.chat_with_rok` and `control.api.get_onboarding_template`; that
  file is the host's, and `get_onboarding_template` is registered by the
  users onboarding module, not here.

## 1.19.1

Requires base_sdk >= 1.40.0 and auth_sdk >= 1.7.0 as before. No install,
integration or floor changes. rokct.ai shows both changes only after a host
re-pin to this version.

* The juvo network site is named "juvo platforms". Ray, 2026-09-11 07:43Z:
  "and juvo is still juvo while i told you its juvo platforms" (first said
  2026-09-09 22:07Z: "in it juvo is juvo platforms", and 22:12Z: "i gave
  you full juvo name"). The `juvo` entry of `sites` in
  `components/custom/landing/agent-network-strip.ts` carried
  `name: "juvo"`; it now carries the string Ray typed, verbatim - never shortened
  to "juvo", never re-cased here (base_sdk 1.32.1's rule on the `name`
  field). The key, the url (`https://juvo.app`) and the two glyph paths
  are unchanged, and no logo artwork is touched: the name is what the
  aria-label and the alt say, and what the marquee draws when the glyph
  will not load.
* The marquee shows wordmarks in capitals. Ray, 2026-09-11 07:45Z: "use
  caps" - "use caps in logos". The wordmark span in
  `components/custom/logos.client.tsx` (the name drawn AS a mark at the
  box's height, since 1.18.1) now carries `uppercase`, so
  "supacharge.school" displays as SUPACHARGE.SCHOOL and the juvo name, when
  drawn as text, as JUVO PLATFORMS. It is a CSS transform on that span and
  nothing more: the declared strings stay exactly as typed (the `name`
  fields, the aria-label and the alt are unchanged), the eyebrow, the item
  boxes and the marks are untouched, and no SVG or picture logo is
  filtered, re-drawn or replaced. Scoped to this SDK's logos section; the
  footer strip is base's component and is not changed here.
* Manifest: version 1.19.1.
* Tests: `network-strip.test.mts` pins `name: "juvo platforms"` and
  refuses the bare "juvo", "Juvo" and "Juvo Platforms";
  `test_manifest.py`'s `test_network_sites_are_declared_here_and_nowhere_else`
  holds the same string and the unchanged url and glyph paths, and
  `test_logos_section_draws_the_network_sites` holds `uppercase` on the
  wordmark span only (not the item box, not the mark) and still refuses
  `lowercase`, `capitalize`, `truncate` and any rewrite of `site.name`.

## 1.19.0

Requires base_sdk >= 1.40.0 (`NetworkStripConfig.sites`, and a base that
carries no site of the network) and auth_sdk >= 1.7.0 as before. Against
base_sdk 1.27.0-1.39.0 the registry's config type rejects the `sites`
property, so this version must not be composed over an older base; over
base_sdk 1.40.0 an agent_sdk <= 1.18.2 composes but draws NO network
strip, because base no longer has a list to fall back on.

* rokct.ai declares the network's sites itself. Ray, 2026-09-11: a shell
  with no declaration shows no "Trusted by" strip - a shell outside the
  network must not list products it has nothing to do with - and site
  names are brand content base may not hard-code, so base_sdk 1.40.0
  emptied `NETWORK_SITES` and added `sites` to the config a home SDK
  registers. `components/custom/landing/agent-network-strip.ts` now sets
  `sites`: the five entries base's `network-sites.ts` held from 1.23.0 to
  1.39.0, moved entry for entry - `rokct` (rokct.ai, its own light and
  dark glyphs), `supacharge` (supacharge.school, a wordmark) and `juvo`
  (juvo, its own glyphs) with the same names, origins and logo paths, and
  `hosting` and `telephony` as the same hidden place-holders (`url: null`,
  `shown: false`, "No domain yet (Ray, 2026-09-09)": an unused surface is
  switched off, never removed). The new `AgentNetworkSite` interface
  states base's `NetworkSite` shape structurally, like the rest of the
  module, so an older base still compiles the shell. The placement is
  unchanged (`"section"` on /landing, the footer row elsewhere), the
  heading is still base's default, the order the list's, nothing hidden,
  and base still leaves rokct.ai itself out by host - so rokct.ai keeps
  exactly the strip it had: one "Trusted by" with supacharge.school and
  juvo. lms_sdk's registration (`footer: false`, landing `"none"`) keeps
  supacharge.school free of the strip, and a shell that registers nothing
  draws none, as ruled.
* Tests: `network-strip.test.mts` asserts the five keys in order, the
  three origins and brand strings, the glyphs and the wordmark, the two
  hidden place-holders, and that every url is an https origin and every
  logo is on its site's own origin with no parameter;
  `test_manifest.py`'s `test_network_strip_says_where_and_which` allows
  the module exactly those URLs, and NEW
  `test_network_sites_are_declared_here_and_nowhere_else` holds the
  shape and that no other template of this SDK restates the list.
* The six tenant calls that still handed frappe-js-sdk an object send
  something again. `FrappeApp.call()` takes no argument, so
  `(client as any).call({ method, args })` in `app/(chat)/api/chat/route.ts`
  (both session rolls), `api/error/route.ts`, `api/reminders/pending/route.ts`,
  `api/summarize/route.ts`, `app/(chat)/page.tsx` and the untyped
  `client.call({...})` in `app/actions/ai/control.ts` posted nothing and
  resolved to a FrappeCall object: no summary, no error log, no
  notifications, no settings, silently. Each now goes through base's
  `gatewayCall(client, cmd, payload)` like the rest of this SDK's actions
  (`admin.ts`, `hr.ts`), which POSTs `{cmd, payload}` to the gateway and
  keeps Frappe's `message` envelope, so the `.message` readers stand and the
  summaries read `message.summary`. The cmds are the prefix-free manifest
  keys the gateway accepts on a tenant site:
  `rcore.api.plan_builder.summarize_chat_session` is
  `api.plan_builder.summarize_chat_session` (agent/frappe's manifest),
  `rcore.tenant.api.log_frontend_error` is `tenant.api.log_frontend_error`
  (core's telemetry manifest); `frappe.client.*` stays verbatim. No
  per-method dotted URL is introduced. NEW `TestGatewayCalls` in
  `test_manifest.py` holds that no template hands `.call(` an object, names
  no `rcore.`-prefixed cmd, and that the converted sites name those keys.
* Two more cmds spelt for a retired route. `api/error/route.ts` sent the
  control site `control.api.log_frontend_error`, a per-method alias the
  gateway does not route on a control site: it is now
  `control:log_frontend_error`, the key core's telemetry manifest
  registers, still on the control client; the unused `OnboardingService`
  import goes. `app/services/all/agent/plan.ts`, `memory.ts` and
  `tasks.ts` built their cmds on `paas.api`, a retired app name: the
  namespaces are `api.plan_builder` and `api`, so `chat_with_rok`,
  `commit_plan`, `query`, `search`, `semantic_search`, `record_event`,
  `dispatch_ai_task` and `get_ai_result` reach the `{app_name}.api.*` keys
  agent/frappe's manifest registers. `TestGatewayCalls` also refuses a
  `paas.`-prefixed cmd and holds the three namespaces and the control key.
* `/chat` is a route. The header's "Chat with ROK" action and its AI Chat
  entry, the chat section's "Explore now" and the landing config's chat CTA
  all link to `/chat`, but the chat surface is `app/(chat)/page.tsx` at `/`
  and the only file under `chat/` was `[id]/page.tsx`, so `/chat` matched
  nothing and 404'd on the composed rokct.ai shell. NEW
  `app/(chat)/chat/page.tsx` re-exports the root page's default export (it
  exports nothing else), so a guest is sent to `/landing` and a signed-in
  visitor to a fresh `/chat/<id>` exactly as at `/`; the
  `templates/app/(chat)` directory install already carries it, as it does
  `chat/[id]/page.tsx`, and the hrefs stand. The Product group's "Web App /
  Open in browser" entry still points at `/dashboard`, which leads nowhere:
  no route of that name exists on the host or in any SDK of this
  repository, and `/portal`, the one candidate, is the host's Client Portal
  (telephony and hosting subscriptions, balance, quotes), not the chat web
  app, so the href is left rather than pointed at the wrong page;
  `/affiliate` and `/teams` are in the same state. NEW `TestNavLinks` in
  `test_manifest.py` holds that `/chat` is the root chat page and that
  every href `agent-header-menu.ts` authors is an anchor, an https URL or
  a route this manifest installs, with exactly those three as the known
  exceptions - a set that may only shrink.
* The compare block's "Buy now" and "Explore plans" no longer 404. Both
  pointed at `/pricing`, a route no host or SDK of this repository
  installs; the plans are the `pricing` section the block renders in
  (`copied-pricing.tsx`'s `meta.nav` id, the one the header's `anchors`
  names), so `agent-landing-config.ts` now links them to `#pricing`.
  `TestNavLinks` now holds the landing config's hrefs to the same rule as
  the header's, with the same known-dead set and no new exception.
* `chat/[id]/page.tsx` reads its params, and a failed read is a 404.
  The page took `params: any` and read `const { id } = params;` without
  awaiting: on the host's Next 16 a route segment's params are a Promise,
  so `id` was undefined and `getChatById` queried on NULL; that read was
  also made before `await auth()`, on nobody's behalf, and unguarded, so
  a database failure was a 500. `params` is now typed
  `Promise<{ id: string }>` and awaited, the session is read first (the
  same three `notFound()` outcomes stand: no session, no chat, another
  user's chat), and the read follows `app/(chat)/page.tsx`'s convention -
  a lazy `await import("@/db/queries")` inside try/catch that logs one
  line with no connection detail and calls `notFound()`. NEW
  `TestChatIdPage` in `test_manifest.py` holds all three.
* Release order: RokctAI/core's base_sdk 1.40.0 merges first; this
  release follows it and the two are re-pinned together.

## 1.18.2

Requires base_sdk >= 1.32.0 and auth_sdk >= 1.7.0 as before. No install,
integration or floor changes.

* The plan row no longer draws a scrollbar under itself. Ray asked for the
  card rows to be one horizontally swipeable row on a phone so the page is
  not a long vertical scroll; on the pricing section a scrollbar was still
  drawn under the row he asked to be swiped.
  * `components/custom/pricing.client.tsx` asked for the bar to be hidden
    with a `no-scrollbar` class, and that class is defined nowhere - not in
    this SDK, which ships no CSS at all, and not in the shell. It compiled
    to no rule, so the only declarations that reached a browser were the
    row's own inline `scrollbarWidth` and `msOverflowStyle`: Firefox and
    legacy Edge were covered and webkit was not, which left base_sdk's
    yellow thumb (`app/styles/rokct-scroll.css`) under the row in Chrome
    and Safari - every phone Ray looks at it on.
  * The row now states the rule itself, in the className, in the three
    forms the three engines read: `[scrollbar-width:none]` (Firefox),
    `[-ms-overflow-style:none]` (legacy Edge/IE) and
    `[&::-webkit-scrollbar]:hidden` (Chromium/WebKit). The inline style is
    gone, because it said a subset of the same thing in a second place.
  * Tailwind utilities rather than a stylesheet, and not a shared module,
    for the reason `landing/agent-card-row.ts` already gives: this SDK
    ships no CSS, every section in it is Tailwind, and a rule used by one
    component does not need a first-and-only stylesheet plus an import seam
    to carry it. `AGENT_CARD_ROW` hides its own bar with exactly these
    three utilities behind `max-sm:`; the plan row is a scroller at every
    width, so its three carry no breakpoint prefix.
  * Hiding the bar does not hide the scroll: `overflow-x-auto`, the snap
    axis and the 85% cards are untouched, so the row still swipes, still
    flings and still scrolls a focused card into view by keyboard - each
    card holds its own plan link, which is the keyboard path through the
    row. Compiled with the shell's own Tailwind 3.4.19, the class string
    emits `scrollbar-width: none`, `-ms-overflow-style: none` and
    `::-webkit-scrollbar { display: none }` and no `overflow` declaration
    changes; the same compile of the version before this one emits no
    webkit rule at all and no rule whatsoever for `no-scrollbar`.
  * The scrollbar was the row's only visual cue that it scrolls. The row
    keeps the affordance the rest of the page uses - the next card's own
    edge, which its 85% width leaves showing - and this entry adds no dots,
    arrows or gradient, because the class was missing and that is what is
    being fixed here.
  * Manifest: version 1.18.2.
* Tests: `test_the_plan_scroller_hides_its_scrollbar` pins the three
  utilities, the absence of the inert class and of the inline style that
  repeated it, and that the row still declares `overflow-x-auto`.

## 1.18.1

Requires base_sdk >= 1.32.0 and auth_sdk >= 1.7.0 as before. The names
the marquee draws are base's list: base_sdk 1.32.1 carries the Supacharge
entry's declared brand string, and a re-pin of both is what puts the right
name on rokct.ai.

* The logos marquee has its sizing and its feel back, and draws the
  network's names verbatim. Ray, 2026-09-10: "logos in rokct are wrong.
  wrong names and also it lost sizings and feel old one had". Live
  rokct.ai (agent_sdk 1.17.0 over base_sdk 1.29.0) showed the row as
  "Supacharge" and "juvo" in 18px text, resolved after hydration. Three
  causes, two of them here:
  * WRONG NAMES: base's `NETWORK_SITES` named the Supacharge site
    "Supacharge" - a re-cased, shortened form of the brand string the
    product declares ("supacharge.school", lowercase, Ray's 2026-09-10
    ruling) - and the site is a `wordmark` entry, so the marquee drew that
    form AS the brand. Fixed in base_sdk 1.32.1; this SDK never rewrites
    a name (no case transform, no truncation - tested), so the fix reaches
    the marquee on re-pin.
  * LOST SIZING: the old marquee drew every logo as a picture filling the
    item box (96x32 on a phone, 160x48 from `md`, `object-contain`), so
    each mark stood the box's full height. 1.17.0 kept the box for marks
    but drew a wordmark site as `text-lg` (18px) text inside it, a third
    of the height of the marks beside it. `components/custom/
    logos.client.tsx` now draws a wordmark AS a mark: `text-2xl` in the
    32px box and `md:text-4xl` in the 48px box (the letter height the old
    wordmark logos had), as wide as the name is, the old box's width as
    its minimum (`min-w-[6rem] md:min-w-[10rem] px-2`). A mark keeps the
    old box exactly (`h-8 w-24 md:h-12 md:w-40`, `object-contain`). The
    section, eyebrow, track, gaps (`gap-8 md:gap-16`), grayscale at 70%
    with full colour on hover, the 20s three-lane run and the paused-on-
    hover rule are untouched.
  * LOST FEEL: 1.17.0 read the strip in a client effect after hydration,
    so the served page had no row and it popped in after; the old section
    rendered with the page. `components/custom/logos.tsx`, the entry
    (a server component since 1.18.0), now resolves the strip on the
    server - `loadNetworkStrip()` and `resolveNetworkStrip()` from base's
    pure registry, the shell's own host as base's `loadSelfHost` resolves
    it (`NEXT_PUBLIC_SITE_URL`, else the registered site-metadata `url`,
    restated because base's `loadResolvedNetworkStrip` lives in its
    `"use client"` file) - asks `networkStripRendersAt(strip, "section")`
    once, and renders the marquee with the result as a prop. The row is in
    the first HTML, with alt texts, without JavaScript. The client half
    keeps the broken-image fallback and adds base's mount check for an
    image the browser failed before React attached `onError`.
  * Manifest: version 1.18.1. No install, integration or floor changes.
* The 1.18.0 entry above is rewrapped so no line starts with `#`
  followed by text: markdownlint MD018 read the wrapped "core #215:" as a
  heading and failed the host re-pin on `.rokct/cache/agent/CHANGELOG.md`.
  Wording unchanged.
* Tests: `test_logos_section_draws_the_network_sites` pins the entry's
  server-side resolution (the registry calls, the host rule, the
  `"section"` surface, the prop), the mark box, the wordmark box and type
  size, the name drawn verbatim with no case transform or truncation, and
  no effect-loaded strip; `test_section_entries_are_server_safe` accepts
  an async default export.

## 1.18.0

Requires base_sdk >= 1.32.0 (the landing rendered on the server,
core #215: `app/landing/page.tsx` reads each registered section's `meta`
through `components/custom/landing/landing-page.ts`) and auth_sdk >= 1.7.0
as before.

* Every landing section's ENTRY module is server-safe. Under base_sdk
  1.32.0 the page imports each `PAGE_SECTIONS` entry on the server to read
  `meta.order`, `meta.nav`, `meta.renders` and `meta.rootClass`. A module
  that starts with `"use client"` hands the server only client-reference
  proxies, so all four read undefined: the section's DOM id fell back to
  the module name, the floating nav said "Scroll to <module>", the
  header's `pricing` anchor (resolved against copied-pricing's `meta.nav`
  id) did not resolve and so was dropped, and no `renders()` rule could
  apply. The rule now, for every section this SDK registers:
  * The entry (`components/custom/<name>.tsx`, the file the
    page-sections integrations line imports) carries no `"use client"`,
    exports `meta` as plain data and a default component that renders on
    the server.
  * Hooks, state, effects, browser APIs and framer motion live in the
    sibling `components/custom/<name>.client.tsx`, which starts with
    `"use client"` and is rendered by the entry's default export with the
    props it needs (`id`; the prefetched `plans` for pricing; the whole
    `nav` for the floating nav) - all data, never a function, across the
    boundary. The entry re-exports the sibling's named component, so an
    import of `{ Pricing }`, `{ FaqSection }` and the rest from the entry
    path still resolves.
  * Split that way: `floating-nav` (IntersectionObserver, scroll-to, the
    framer tick), `chat-section` (carousel, framer cards), `logos` (the
    effect that awaits `loadResolvedNetworkStrip()` - exported by base's
    `"use client"` `network-strip.tsx`, so it stays a client call - and
    the broken-image fallback), `social-section` and `workflow-section`
    (carousels), `pricing` (billing toggle, currency selector, the
    localisation effect, the category scroll and the tab state, now the
    named client export `PricingSection`), `copied-pricing` (active-card
    state, the framer deck) and `faq-section` (open-item state, the
    framer accordion). Eight `.client.tsx` files, installed beside their
    entries.
  * Not split: `all-features-section` and `testimonials-section` have no
    hook, no effect, no browser API and no framer element - `next/image`
    renders on the server - so the whole section is the entry and there
    is no sibling.
  * Markup and behaviour are unchanged: the same elements, classes, ids
    and nav labels, the same interactions after hydration. `meta.renders`
    stays pure (no section declares one; none may read `window` or
    `localStorage`).
  * Checked and left alone: `agent-hero-form.tsx` and
    `agent-opportunities.tsx` keep `"use client"` - base loads the hero
    form through `next/dynamic` inside its client `hero-view.tsx`, and the
    form loads the hero sections itself, so the server never reads a
    `meta` from either; `agent-hero-copy.ts` and `agent-header-menu.ts`
    (the two registry modules the server does read) never carried the
    directive. This SDK registers no theme.
  * Manifest: version 1.18.0; the eight `.client.tsx` siblings installed;
    base floor 1.32.0 on the `page-sections.ts` and `hero-config.ts`
    notes.
* Tests: `test_section_entries_are_server_safe` (every installed
  page-sections entry module has no `"use client"` directive, exports
  `meta` and a default; every entry whose sibling exists imports it and
  the sibling starts with `"use client"`, carries no `meta` and is
  installed to the path beside its entry; no entry's `meta` names
  `window`, `document` or `localStorage`; the eight split names and the
  two unsplit ones are the ones listed here),
  `test_logos_section_draws_the_network_sites` reads the marquee from
  `logos.client.tsx` and the `meta` from `logos.tsx`, and
  `test_floors_are_stated` names 1.32.0.

## 1.17.0

Requires base_sdk >= 1.27.0 (the `"section"` landing placement of the
network strip and its once-per-page rule) and auth_sdk >= 1.7.0 as before.
Against base_sdk 1.23.0-1.26.0 the registry's placement type rejects
`"section"` and `networkStripRendersAt` has no `"section"` surface, so this
version must not be composed over an older base.

* The logos section is rokct.ai's "Trusted by" row. Ray, 2026-09-09: "we
  now have two trusted by instead of using the logos section rokct had",
  and "logos should not lose function and its look". rokct.ai's landing
  page showed base's strip under the hero (`landing: "afterHero"`) AND in
  the host footer, which the shell's layout draws on `/landing` too
  (`footer: true`). So:
  * `components/custom/logos.tsx` keeps its marquee - the same section,
    the same eyebrow, the same track (grayscale at 70%, full colour on
    hover, the run paused while hovered, three lanes shifted by a third
    every 20s through the host's `marquee` keyframes), the same item box -
    and its items are base's resolved network sites
    (`loadResolvedNetworkStrip` from `components/custom/network-strip.tsx`:
    the shell itself left out by host, base's order, minus what
    `agent-network-strip.ts` hides) under base's heading, "Trusted by". A
    site with a logo draws it (its dark twin in dark mode; its name if the
    image will not load), a wordmark site draws its name. Every box is a
    link to the site's own origin, `target="_blank" rel="noopener"`, and
    nothing else: no query string, no click handler, no measurement.
  * `components/custom/landing/agent-logos.ts`, the pure track rule: a
    lane repeats the list until it is at least eight items long
    (`LOGOS_LANE_MIN`), the track is that lane three times
    (`LOGOS_TRACK_LANES`), so a two-site list still fills a wide viewport
    and the -33.33% shift loops seamlessly. Executed under node.
  * `agent-network-strip.ts` registers `placement: { landing: "section",
    footer: true }`. base's `afterHero` and `beforeFooter` surfaces draw
    nothing on `/landing`, base's once-per-page rule keeps the footer
    strip off that route, and every other page - the opportunities pages,
    careers, legal, status - still gets the footer strip through
    rokctai_frontend's `footer.tsx` (`<NetworkStrip surface="footer" />`
    since host #148). One "Trusted by" per page.
  * `AGENT_LANDING_CONFIG.logos` and the `LogosConfig` type are gone. The
    block was `null` since 1.13.0; the list it used to hold - Walmart,
    Cisco, Netflix, Pinterest, Zoom, Sony, Ebay, Uber, hotlinked from a
    chat template's CDN - was never Ray's, and the section has no copy of
    its own now: the items are base's list, the heading base's default.
  * `mask-image-linear-gradient` on the track wrapper is kept as it was.
    No stylesheet in the host or in base defines it - the fade has been a
    no-op class since the section was written - so the look is unchanged;
    flagged here, not fixed.
  * Manifest: version 1.17.0; `agent-logos.ts` installed; requires
    `components/custom/network-strip.tsx` and
    `components/custom/landing/network-sites.ts` beside the registry;
    base floor 1.27.0.
* Tests: `test_logos_section_draws_the_network_sites` (the section reads
  base's resolved strip, asks for the `"section"` surface, links each
  site's origin with `target="_blank" rel="noopener"`, carries no
  third-party host, no tracking word and no click handler, keeps the
  marquee classes and the 20s run, and the config has no `logos` block),
  `test_network_strip_says_where_and_nothing_more` names `"section"`,
  `test_floors_are_stated` names 1.27.0, `network-strip.test.mts` asserts
  the placement and `logos-track.test.mts` executes the lane and track
  rule.

## 1.16.0

Requires base_sdk >= 1.26.0 (the platform marks under public/brand/marks/,
which base now installs on every host) and auth_sdk >= 1.7.0 as before.
Against base_sdk <= 1.25.0 the paths this SDK names resolve to no file and
the three hero badges and the header's extension button draw a broken
image, so this version must not be composed over an older base.

* The store marks are base_sdk's, not this SDK's. base_sdk 1.26.0 installs
  `public/brand/marks/chrome-web-store.svg`, `google-play.svg`,
  `app-gallery.svg`, `app-store.svg` and `windows.svg` on every host - the
  one set of official platform marks, shared by every home SDK - and a home
  SDK opts into a file by naming its path as the image src. So:
  * `templates/public/brand/marks/chrome-web-store.svg` and
    `google-play.svg` (1.15.0) are gone, with the `templates/public/brand`
    -> `public/brand` mapping they installed through: this SDK installs
    nothing under `public/` any more. base's chrome-web-store.svg is this
    SDK's 1.15.0 drawing; base's google-play.svg is lms_sdk 1.16.0's file
    (the same four Google colours, the triangle centred in a square frame)
    in place of this SDK's 994-byte one, so rokct.ai's Play badge draws
    the one file every shell draws.
  * `agent-hero-copy.ts` and `agent-header-menu.ts` keep the same path
    literals (`/brand/marks/chrome-web-store.svg`,
    `/brand/marks/google-play.svg`): nothing visible changes on the Chrome
    Web Store badge, the Google Play badge or the "Add ROK Extension"
    button.
  * The App Store badge draws the official file too. Ray, 2026-09-09:
    rokct.ai gets the same official App Store file supacharge.app has.
    `agent-hero-copy.ts` adds `APP_STORE_MARK` (`{ src:
    "/brand/marks/app-store.svg", alt: "App Store" }`) and names it under
    `"app-store"` in `LOCAL_MARKS`, in place of base's built-in Apple
    glyph, so all three of rokct.ai's badges now draw their platforms'
    official marks ("we use what these platforms use for familiarity").
  * No CSS. base applies the dark-mode treatment for the two monochrome
    files, app-store.svg and windows.svg, itself, keyed on the src
    basename, and never filters a coloured mark; a home SDK must not ship
    its own rule for them, and this SDK never did.
  * Manifest: the public/brand install entry is gone; base floor 1.26.0.
* Not touched: `agent-landing-config.ts`'s section images, which still
  hot-link from a third party's CDN - known placeholders under Ray's
  15:02Z ruling, out of this release.
* Tests (`tests/test_manifest.py`, 24 python):
  `test_chrome_mark_is_installed_locally` and
  `test_google_play_mark_is_installed_locally` become
  `test_marks_are_base_sdks_not_this_sdks` (no `templates/public` in this
  SDK, no install entry for it),
  `test_hero_copy_is_registered_where_base_looks` asserts the App Store
  entry and that every mark the hero and the header name is a
  `/brand/marks/` path, `test_header_and_hero_surfaces_name_no_third_party_host`
  keeps its no-`cdn.` rule over the header menu and the hero copy, the
  floor assertions add 1.26.0; node suite `hero-copy.test.mts` asserts the
  three badges and the header CTA draw base's files.

## 1.15.0

Requires base_sdk >= 1.25.0 (an image icon, `{ src, alt }`, on
HeaderMenuAction.icon) and auth_sdk >= 1.7.0 as before. An older
HeaderMenuAction.icon takes only the named glyphs and rejects the object at
build time, so this version must not be composed over base_sdk <= 1.24.0.

* The Chrome Web Store mark is back on rokct.ai, served by the shell
  itself. The old host header drew it on "Add ROK Extension" as a 16px
  `next/image` hot-linked from a third party's CDN
  (cdn.getmerlin.in/cms/Chrome_Web_Store_icon_5e2d8a5a4f.svg, alt
  "Chrome"), and the 1.14.0 restore left it out for that reason, drawing
  lucide's "chrome" glyph instead (1.12.0). Ray, 2026-09-09: "i dont think
  merlin owns [that icon] so use it but bring it local". So:
  * `templates/public/brand/marks/chrome-web-store.svg` - the same drawing
    (29x26 viewBox, 13 paths, a radial gradient, a mask and a clip, every
    reference a fragment of the file itself; no script, no foreign
    object, no font, no external href), installed to `public/brand/marks/`
    through the `templates/public/brand` -> `public/brand` mapping lms_sdk
    installs its Android and Windows marks through. No CDN.
  * `agent-header-menu.ts`: add-extension's icon is
    `{ src: "/brand/marks/chrome-web-store.svg", alt: "Chrome Web Store" }`
    through base_sdk 1.25.0's image icon on an action, drawn as a plain
    `<img>` in the 20px glyph slot before the label, in the bar and in the
    burger panel. The named glyph is gone from this file.
  * `agent-hero-copy.ts` (new; the hero's "Available in the / Chrome Web
    Store" badge was drawing the same lucide glyph): this SDK's first hero
    copy, registered with one line at base's `// @rokct-sdk-hero-copy-start`
    marker. It lays ONE field over `HERO_CONFIG`: base's own badges, in
    base's order and gating, with the Chrome Web Store badge's `icon` as
    that same file (`withLocalMarks`, keyed by base's badge ids). The App
    Store badge keeps its Apple glyph and no word is restated. No
    dark-mode inversion: the marks are multi-colour drawings, drawn as
    they are in both themes, unlike lms_sdk's single-colour tracings.
  * `templates/public/brand/marks/google-play.svg` - the Google Play badge
    too. Ray, 2026-09-09, on supacharge's marks: "we already have nice
    icons in buttons in hero of rokct but supacharge is getting bad ones.
    we use what these platforms use for familiarity". base 1.23.0 had
    stripped that badge's CDN icon and left it without one, so rokct's
    "GET IT ON / Google Play" badge was not drawn at all. The file is the
    coloured Play triangle in Google's own brand colours (#4285F4,
    #34A853, #FBBC04, #EA4335; 25x26 viewBox, 4 paths, 994 bytes, nothing
    unsafe, no host) - the drawing rokct's hero showed before the strip -
    and the hero copy sets it as that badge's icon, so all three of
    rokct's badges now draw their platforms' own marks.
  * Manifest: `hero-config.ts` and `hero-copy.ts` join `requires`; base
    floor 1.25.0.
* Not touched: base's own Chrome badge default (lucide's glyph, for every
  other shell) and `agent-landing-config.ts`'s section images, which still
  hot-link from that CDN - known placeholders under Ray's 15:02Z ruling,
  out of this release.
* Tests (`tests/test_manifest.py`, 25 python):
  `test_header_action_carries_the_local_chrome_mark`,
  `test_chrome_mark_is_installed_locally` and
  `test_google_play_mark_is_installed_locally` (each file parses, carries
  nothing unsafe and references no host; the Play mark in Google's four
  colours),
  `test_hero_copy_is_registered_where_base_looks`,
  `test_header_and_hero_surfaces_name_no_third_party_host` (no
  `cdn.getmerlin.in`, no host but the store, in the header menu, the hero
  copy and the marks directory), the floor assertions; node suite
  `hero-copy.test.mts` (the badge
  mapping, the untouched list, the header and hero naming one file) with
  `stubs/components/custom/landing/hero-config.ts`, and the header-menu
  case in `register-config.test.mts` updated.

## 1.14.0

Requires base_sdk >= 1.24.0 (HeaderBrand.badge, HeaderBrand.collapse and
the "secondary" HeaderMenuAction.variant) and auth_sdk >= 1.7.0 as
before. An older HeaderBrand rejects the extra properties at build time,
so this version must not be composed over base_sdk <= 1.23.0.

* The header's brand is the old header's brand again. Ray, 2026-09-09, on
  rokct.ai after PR #147 (base_sdk 1.21.0, agent_sdk 1.12.0): "header lost
  functions the old rokct header had"; the standing ruling is that
  rokct.ai keeps EVERYTHING its old host header (rokctai_frontend's
  hand-written `components/custom/header.tsx` before its PR #143) had.
  Set against that file, the shared header rendered the menu, the panel,
  the badges, the Chrome CTA, the burger and the auth state, but had
  dropped what the old header did with its BRAND. `agent-header-menu.ts`
  now declares it, through base_sdk 1.24.0's `HeaderMenu.brand`:
  * `badge: true` - the mark with its BETA strip (the old header's
    `<BrandLogo width={44} height={44} showBadge={true} />`).
  * `collapse: { delayMs: 1500, code: brandingCode }` - the wordmark at
    60px that slid away 1.5s after load, leaving the mark, the visitor's
    COUNTRY CODE and a chevron; the desktop nav fading with it and coming
    back on hover or scroll. `brandingCode()` reads the code and its
    inline style from `getBrandingSync()` (app/config/platform.ts, already
    a `requires` file), the same cache the old header read, on the client
    after mount; an empty cache collapses to the mark alone, as before.
  * `chat-rokct` is `variant: "secondary"`: the old nav drew "Chat with
    ROK" as a filled muted button (`bg-zinc-700`), not an outline; base
    paints it in the shell's secondary tokens.
* Not restored, on purpose: the old header's bar width
  (`max-w-screen-2xl`), its mobile panel's `text-2xl` links, its panel's
  fade-and-slide, the mobile CTA's `#4f46e5` and the Chrome Web Store
  icon hot-linked from a third party's CDN - shared chrome, hard-coded
  colours, or a third-party asset; see base_sdk 1.24.0's CHANGELOG. The
  extension CTA still opens rokct's own Chrome Web Store listing, the
  target the old header had; no other store link was added.
* `tests/test_manifest.py`: `test_header_menu_declares_the_old_brand`
  ties the declaration (badge, collapse with its delay and resolver,
  the secondary variant, the resolver's source) to the module, and the
  floors test names base_sdk 1.24.0.

## 1.13.0

Requires base_sdk >= 1.23.0 (the network-strip registry) and auth_sdk >=
1.7.0 as before. Against a base between 1.20.0 and 1.22.0 the shell still
composes - the registry line is skipped with a warning and the module
sits unused - but rokct.ai is not complete without the strip.

* Telephony plans leave rokct.ai (they sell on the telephony shell),
  2026-09-09. The one server-side filter in
  `components/custom/landing/agent-plans-query.ts` is now
  `[["plan_category", "not in", ["Hosting", "paas", "Telephony"]]]`,
  spelled as the backend fixtures spell the category, and
  `pricing.hiddenCategories` in `agent-landing-config.ts` names
  `"telephony"` beside `"lms"`, `"hosting"` and `"paas"` (the frontend
  compares case-insensitively). The `telephony` entry in
  `pricing.categoryStyles` stays: an unused surface is flagged, never
  removed. rokct.ai now lists only its own plan categories; every product
  category is registered in base's plans-query registry by that product's
  home SDK, never by editing the backend.
* The Merlin logo wall is off: `AGENT_LANDING_CONFIG.logos` is `null`
  (Ray, 2026-09-09: "everything served from another company cdn tells
  you is placeholder"). `components/custom/logos.tsx` stays in the tree
  and registered, and renders nothing on `null` - an unused surface is
  flagged, never removed; the network strip takes the slot under the
  hero.
* rokct.ai says where base_sdk 1.23.0's NETWORK STRIP goes. Ray,
  2026-09-09: rokct.ai must not list his other products as choices (each
  has moved to its own shell), but a founder landing on rokct.ai's free
  opportunities pages must still learn about them - a clickable logo
  strip, headed "Trusted by" in his words ("these products already trust
  rokct as they run on it"). He also asked: "rokct already has a section
  called logos, but is it enough?" It is not. `components/custom/logos.tsx`
  is a marquee of Walmart, Cisco, Netflix, Pinterest, Zoom, Sony, Ebay and
  Uber images hotlinked from a third party's CDN (`cdn.getmerlin.in`, a
  chat template's leftover, `AGENT_LANDING_CONFIG.logos`), headed "Trusted
  by professionals at", none of them a link, on /landing only (order 20,
  after the chat section). It stays as it is: an unused surface is
  flagged, never removed.
  * `components/custom/landing/agent-network-strip.ts` (new)
    default-exports this shell's `NetworkStripConfig` for
    `// @rokct-sdk-network-strip-start`
    (`components/custom/landing/network-strip.ts`, base_sdk 1.23.0):
    `placement: { landing: "afterHero", footer: true }` and nothing else -
    base's heading (Ray's wording), the list's order, nothing hidden.
    rokct.ai itself is left out by base, which matches the shell's host
    (`NEXT_PUBLIC_SITE_URL`, else the `url` agent-site-metadata.ts
    registers, `https://rokct.ai`) against its one list
    (`network-sites.ts`: rokct.ai, Supacharge, juvo; hosting and telephony
    hidden until Ray picks their domains). The shape is written out here
    rather than imported, as agent-site-metadata.ts does, so an older
    base still compiles.
  * WHERE. `afterHero` puts the strip right under the hero on /landing -
    the slot a trusted-by row takes, above this SDK's logos marquee.
    `footer: true` puts it above base's `FooterChromeRow`, which is how
    the pages outside /landing get it. Two host facts, flagged rather than
    fixed here: rokctai_frontend's `components/custom/footer.tsx` (the
    footer `app/layout.tsx` renders on EVERY page) still keeps its own
    copy of the copyright row and does not render `FooterChromeRow`, so
    it must adopt the row (or render `<NetworkStrip surface="footer" />`
    itself) before the strip reaches those pages; and the hero's
    opportunity results link to `/opportunities/<type>/<slug>`, a route
    neither this SDK nor the shell installs today.
  * No ad network, no click tracking: the module names no URL at all; a
    link is the site's origin from base's list and nothing more.
  * `tests/test_manifest.py` asserts the install, the integration line
    and its base marker, the placement, that the module names no URL and
    no tracking word, and stages it under node
    (`tests/network-strip.test.mts`) to execute the default export.

## 1.12.0

Requires base_sdk >= 1.20.0 (`HeaderMenuAction.icon`) and auth_sdk >= 1.7.0
(the register registries).

* rokct.ai's register is injected through auth_sdk's register registry.
  Ray, 2026-09-09: "register is not fitting for all, what rokct need is not
  what all needs, any home sdk need to inject what it needs, just like dart
  auth sdk has". auth_sdk 1.7.0 owns the register FLOW - first name, last
  name, email, password, the sign-in - and moved everything rokct-specific
  OUT of its `actions.ts` and `auth-form.tsx`: control provisioning under
  the platform administrator's keys
  (`control:provision_service_subscription` /
  `control:provision_new_tenant`, the `adminCredentials` read), the plan
  select and the `?plan=` prefill, the industry catalogue
  (`getIndustries()`), the country and currency lookup
  (`get_pricing_metadata`), the voucher, the service-plan domain and the
  plan-dependent auto-login rule. Until this SDK put them back, a rokct.ai
  shell on auth 1.7.0 had a generic account form and no provisioning.
  * `components/custom/auth/agent-register-config.ts` (new) default-exports
    the `RegisterConfig` for `// @rokct-sdk-register-start`
    (`components/custom/auth/register-registry.ts`): `enabled: true`, the
    copy `register/page.tsx` carried ("Create Account", "Join thousands of
    companies using {PLATFORM_NAME}", "Get Started", "Already have an
    account?", "Sign in"), and the fields `auth-form.tsx` carried, in its
    order, labelled through the shell's `t` under the same `auth.*` keys:
    `plan` (a select over `getSubscriptionPlans()`, labelled
    `auth.plan_suffix`, `fromQuery: "plan"` for base's
    `LANDING_CONFIG.planSignupUrl` link, "Free" when the URL names none),
    `industry` (a select over `getIndustries()`, required, the form's nine
    fallback names when the read answers nothing), `company_name`
    (required), `country` (required), `voucher_code` and `domain`. No
    post-account steps: rokct.ai's flow had none.
  * `app/(auth)/agent-register-provision.ts` (new) default-exports the
    `RegisterProvisioner` for `// @rokct-sdk-register-provision-start`
    (`app/(auth)/register-provision.ts`): the removed `register()` control
    flow in the same order with the same answers - country and currency
    from `get_pricing_metadata` ("South Africa" when the field is empty,
    "USD" when the site names no currency), "System not initialized.
    Administrator must login first." without an administrator, with a
    company name `control:provision_service_subscription` (Service plan:
    user, domain, one line) or `control:provision_new_tenant` (tenant
    plan) against `ROKCT_BASE_URL` with the administrator's keys as an
    `Authorization` header and the 60s provisioning timeout, "Service
    Provisioning failed" / "Tenant Provisioning failed" on a non-2xx
    answer, "Provisioning exception occurred." on anything else - and the
    auto-login rule as the outcome's `signIn`: a Service plan signs in as
    a normal PaaS login, a tenant AI plan as an onboarding login
    (`extra: { is_onboarding: "true" }`), a tenant non-AI plan not at all
    (`signIn: false`; the site is still being set up). auth adds `is_paas`
    and does the signing in. The provisioner names no `siteName` on
    `signIn`, as the old `loginParams` named none.
  * `app/(auth)/agent-register-helpers.ts` (new): the pieces of that flow
    as they were, moved rather than rewritten - `PROVISIONING_TIMEOUT_MS`,
    `resolveRegisterLocale()` (the raw per-method `get_pricing_metadata`
    fetch; the control site registers no gateway cmd for it),
    `provisionServiceSubscription()` and `provisionNewTenant()` (the two
    `platformCall`s with their payloads), `lookupPlan()` (the
    `getSubscriptionPlans()` read the old auto-login step did), and the
    two rules `isServicePlan()` / `isAiPlan()`.
    `app/(auth)/agent-register-actions.ts` (new, "use server") is
    `getIndustries()` exactly as `actions.ts` exported it - the Industry
    Type catalogue under the administrator's keys - because the config's
    option loader calls it from the client.
  * Two things the registry cannot say, so they moved to the server. The
    domain field used to appear only once a Service (hosting) plan was
    selected and the form sent a hidden `is_service_plan` flag with it; a
    `RegisterField` has no visibility rule, so `domain` is asked as an
    optional field and the provisioner decides service-or-tenant from the
    plan catalogue with the rule the form used (`plan_type` "Service", or
    a name involving hosting; a flag a form still sends is honoured). The
    voucher sat behind a "Use voucher" toggle; it is an optional field.
    The country's default used to be the visitor's branding country
    (`getGuestBranding().countryName`); a `RegisterField` has no async
    default, so the field starts empty and the provisioner's "South
    Africa" fallback applies.
  * The provisioner touches no database. The local user row that maps a
    registered email to its site (auth's `tenantLink.linkRegistration`)
    is auth's write, not this SDK's: the provisioner hands the provisioned
    site back as the outcome's `siteName` for auth to record. No
    credential value is written anywhere; the administrator comes from
    `loadTenantLink().adminCredentials()` (the GlobalSettings row on a
    multi-tenant shell, `ROKCT_ADMIN_API_KEY` / `ROKCT_ADMIN_API_SECRET`
    on a single-tenant one).
  * `manifest.json`: four new installs, two new integrations
    (`agent-register-config`, `agent-register-provision`), new `requires`
    (`app/(auth)/tenant-link.ts`, `app/(auth)/register-provision.ts`,
    `components/custom/auth/register-registry.ts`,
    `lib/actions/getSubscriptionPlans.ts`) with their auth_sdk floors in
    `_comment`. Against auth_sdk <= 1.6.0 the two registry files are
    absent, the installer prints 'Integration target not found' and skips
    the lines, and the shell keeps auth 1.6.0's inline register page.
* The Chrome glyph is back on the header's "Add ROK Extension" button
  (Ray, 2026-09-09: "rokct got its header back but it think it lost its
  chrome icon"; the 1.11.0 known gap). base_sdk 1.20.0 added
  `HeaderMenuAction.icon` and the `chrome` glyph (lucide's own mark, no
  hot-linked image), so `agent-header-menu.ts` sets `icon: "chrome"` on
  the `add-extension` action. Nothing else about the menu changes.
* `tests/` (new): `test_manifest.py` in auth/nextjs's style - the manifest
  and its two register integrations, the floors, the new files' words -
  and two node suites it runs against staged copies with the host modules
  stubbed: `register-config.test.mts` (the config registers enabled with
  rokct's fields and copy; the header menu's `add-extension` carries
  `icon: "chrome"`) and `register-provision.test.mts` (the provisioner is
  the default export; no administrator stops it; a Service plan
  provisions a subscription and signs in; a tenant AI plan provisions a
  tenant and signs in for onboarding; a tenant non-AI plan does not sign
  in; a non-2xx answer is the provisioning failure; the site comes back as
  `siteName`).

## 1.11.0

* rokct.ai lists neither Hosting nor paas plans: Hosting plans belong to the
  hosting shell, paas plans to the delivery-platform storefront. Ray,
  2026-09-09, once the delivery-platform storefront was ruled the seller of
  the delivery platform and its paas plans: "means paas plans leave rokct
  too". Same mechanism as 1.10.0 - each shell filters the shared
  `Subscription Plan` catalog by `plan_category` from its home SDK, the
  backend never learns about shells and no plan id or name is written down.
  * `components/custom/landing/agent-plans-query.ts`: the one filter laid
    over base's generic `LANDING_CONFIG.plansQuery` payload is now
    `[["plan_category", "not in", ["Hosting", "paas"]]]` (a `not in` list
    instead of `!=` one value). The category strings are spelled as the
    backend fixtures spell them - `Hosting`, `paas` - because the server
    compares them verbatim.
  * `agent-landing-config.ts`: `pricing.hiddenCategories` is
    `["lms", "hosting", "paas"]`. The frontend's `hiddenCategories` compare
    case-insensitively (pricing.tsx lower-cases both the config ids and the
    plan's category), so the client-side belt catches a paas row whatever
    its case, as it does a hosting row.
  * The rule, for the next shell: a product shell shows only its own plan
    categories, registered in base's plans-query registry by that shell's
    home SDK, never by editing the backend.
  * The base_sdk floor is unchanged at 1.18.0.
* Known gap, not fixed here (Ray, 2026-09-09: "rokct got its header back
  but it think it lost its chrome icon"). In rokctai_frontend's hand-written
  header the Chrome Web Store mark sat on the "Add ROK Extension" ACTION
  button (a 16px hot-linked third-party CDN image, never an asset in the
  repo); the Browser Extension card in the panel drew FiBox, which is the
  `box` icon 1.9.0 ported. base_sdk 1.18.0's `HeaderMenuAction` has no
  `icon` slot and its closed `HeaderMenuIcon` set has no Chrome glyph, so
  `agent-header-menu.ts` cannot carry it without a base change; a
  hot-linked trademark image is not brought back. Follow-up: base adds
  `icon` to actions and a `chrome` glyph, then this SDK sets it on
  `add-extension`.

## 1.10.0

* rokct.ai no longer shows the platform's hosting plans. Ray, 2026-09-09:
  the hosting shell is "just a seperate frontend for rokctapp, but it points
  to control site. just hosting focused and filter subscriptions to show
  only hosting related" - and "this means rokctai_frontend will also filter
  out hosting related subscriptions". One control backend serves several
  storefront shells, so each shell filters the shared `Subscription Plan`
  catalog by `plan_category` from its home SDK; the backend never learns
  about shells and no plan id or name is written down anywhere.
  * New `components/custom/landing/agent-plans-query.ts` default-exports a
    `LandingPlansQuery` for base_sdk's plans-query registry
    (`components/custom/landing/plans-query.ts`, base_sdk >= 1.9.0): base's
    generic `LANDING_CONFIG.plansQuery` - same doctype, fields and order -
    with one filter laid over its payload,
    `[["plan_category", "!=", "Hosting"]]`. The manifest registers it with
    one line at `// @rokct-sdk-plans-query-start`, so the filter runs on the
    server and the hosting rows are never fetched. A host whose
    `landing-config.ts` sets `plansQuery` to `null` still prefetches no
    plans: the module exports `null` in that case.
  * `agent-landing-config.ts`: `pricing.hiddenCategories` is
    `["lms", "hosting"]` (pricing.tsx lower-cases both sides before it
    compares), the client-side belt to that server-side brace, so a plan
    row that reaches the section by any other path is dropped too.
  * `pricing.categoryStyles.hosting` stays where it is: an unused surface
    is flagged, never removed, and the hosting shell's home SDK registers
    the opposite query (Hosting only) against the same catalog.
  * The base_sdk floor is unchanged at 1.18.0; the plans-query registry
    has been in base since 1.9.0 and `plans-query.ts` is now listed in
    `requires` beside the other registries this SDK writes into.

## 1.9.0

* The registered header menu fills base_sdk 1.18.0's mega-panel fields, so
  rokct.ai gets its mega menu back. Ray, 2026-09-09: "no mega menu anymore"
  on rokct.ai is a regression; rokct keeps everything its old header had.
  base_sdk 1.14.0 to 1.16.0 opened a dropdown PER group, so the five columns
  1.8.0 registered became five narrow menus on the bar; 1.18.0 opens them
  as ONE panel under the first group's label and draws an item with a
  `description` or an `icon` as a card.
  * `components/custom/landing/agent-header-menu.ts`: Product stays the
    first group, so "Product" is the one desktop trigger as it was in the
    hand-written header. Its three platform entries carry what the old
    panel's left-hand cards showed: Browser Extension `icon: "box"` with
    `header.chrome_support` ("Supports Chrome"), Web App `icon: "globe"`
    with `header.browser_support` ("Open in browser"), Mobile Apps `icon:
    "smartphone"` with `header.mobile_support` ("iOS and Android") - the
    FiBox / FiGlobe / FiSmartphone tiles and their blurbs, read through
    `word(key, fallback)` like every other label. AI Chat, Productivity,
    Tools and Summary are unchanged and render as the four headed columns
    beside the cards, exactly the old right-hand grid.
  * The base_sdk floor is 1.18.0: `description` and `icon` are extra
    properties on a `HeaderMenuLink` literal, which TypeScript rejects
    against an older `HeaderMenu`, so 1.9.0 must not be composed over
    base_sdk <= 1.17.0. The manifest `_comment` entries for
    `components/custom/landing/header-menu.ts` and
    `components/custom/header-menu.tsx` say so.

## 1.8.0

* rokct.ai's header menu is registered into base_sdk's shared header. Ray,
  2026-09-09: rokct.ai and supacharge.app must use ONE header, the same
  component, with the menu inside it. base_sdk 1.14.0 ships that header and
  its `header-menu.ts` registry (anchors, links, `groups`, `actions`); what
  it cannot know is rokct.ai's WORDS, which lived only in
  rokctai_frontend's hand-written `components/custom/header.tsx` and the
  `PLATFORM_FEATURES` registry in `app/config/features.ts` it drew its mega
  menu from. New `components/custom/landing/agent-header-menu.ts`
  default-exports those words as a `HeaderMenu`, entry for entry, and the
  manifest registers it with one line at `// @rokct-sdk-header-menu-start`.
  * `pricing` is an ANCHOR, not a link: `copied-pricing.tsx` registers
    `{ id: "pricing", label: "Pricing" }` in its `meta.nav`, so base lifts
    the label from the live nav and drops the entry on a render where the
    section is not on the page, which a hand-written `#pricing` could not.
    Affiliate (`/affiliate`) and Teams (`/teams`) are routes the page has no
    section for, so they are fixed `links`.
  * The Product dropdown's five columns are `groups`: Product (Browser
    Extension, external to the Chrome Web Store; Web App `/dashboard`;
    Mobile Apps, SOON), AI Chat (Chat with ROK `/chat`), Productivity (AI
    ERP SOON, Tender Assist NEW, Telephony), Tools (Fraud Detector, Loan
    Management, Tenders NEW, Funding NEW) and Summary (YouTube Summarizer,
    Article Summarizer). Unreleased features keep their `#` hrefs; base
    renders a SOON entry non-navigable, so none of those is followed.
    `features.ts` marks Mobile Apps `label: "none"`; it is SOON here on
    Ray's instruction for this menu.
  * `actions`: Chat with ROK (`/chat`, ghost) and Add ROK Extension (Chrome
    Web Store, primary, external) - the two buttons at the right-hand end of
    the old header.
  * Labels come from the shell's own dictionary through `t`
    (`app/lib/i18n`, already a `requires` file; rokctai_frontend's en.json
    carries every `features.*` and `header.*` key used), read once at module
    load since `t` is a synchronous lookup over static JSON and the
    header-menu contract wants already-translated strings. A `word(key,
    fallback)` helper keeps the English beside each key so a shell whose
    dictionary lacks a key shows the word rather than the key.
* `components/custom/floating-nav.tsx` draws its new/soon pill with base's
  ONE `components/custom/menu-label.tsx` (`MenuLabel`: bg-primary with black
  text, Ray: "use primary color and text in black") instead of its own
  `bg-primary text-primary-foreground` span, so the nav and the header the
  menu now lives in cannot show two different pills.
* `components/custom/landing/agent-hero-form.tsx`: the send button's active
  state paints `bg-primary text-black hover:bg-primary/90` instead of the
  hard-coded `bg-yellow-400 … hover:bg-yellow-500`, so rokct.ai's brand
  colour lives in the shell's `--primary` token like everything base renders
  since 1.14.0 (the hero's rotating word, the menu label). It was the only
  brand yellow left in this SDK's templates: the remaining `yellow-*`
  classes (`components/tasks/deal-task.tsx` priority border,
  `components/notes/note-card.tsx` sticky-note palette,
  `components/flights/boarding-pass.tsx` ticket, `components/custom/
  weather.tsx` sun, `components/overviews/project-overview.tsx` on-hold
  status) are semantic colours, not the brand, and are unchanged.
* New `components/custom/landing/agent-site-metadata.ts`: rokct.ai's site
  metadata - siteName, url, `<title>`, tagline, description, keywords,
  `en_ZA`, and `/images/logo.svg` as the logo base draws into its generated
  Open Graph / Twitter preview image - default-exported for base_sdk
  1.15.0's site-metadata registry and registered with one integrations line
  at `// @rokct-sdk-site-metadata-start` in
  `components/custom/landing/site-metadata.ts`.
  * That registry is OPTIONAL in this release's base floor. Against
    base_sdk 1.14.0 the target file does not exist and
    `sdk_installer_base.py update_integrations()` prints "Integration
    target not found" and skips the line, so the module installs and sits
    unused; for the same reason it declares the shape it fills
    (`AgentSiteMetadata`, the `SiteMetadataCopy` fields) instead of
    importing base's type, because an `import type` of a file that is not
    on disk is a compile error and a shell on 1.14.0 must still build.
* `templates/app/(chat)/opengraph-image.png` and `twitter-image.png` are
  removed. They were the Vercel "Gemini Chatbot Starter Template" cards
  1.6.0 took over from the shell with the rest of the `(chat)` tree; with
  nothing at those App Router conventions, base's generated preview image
  (drawn from the metadata above once base 1.15.0 is composed) wins. The
  `(chat)` directory install is unchanged - it walks whatever is there, so
  there was no per-file install line to remove.
* base_sdk floor: >= 1.14.0. `requires` lists
  `components/custom/landing/header-menu.ts`,
  `components/custom/header-menu.tsx`, `components/custom/menu-label.tsx`
  and `components/custom/landing/site-metadata.ts` (the last one optional,
  as above), and the manifest's per-file notes say which base version
  carries each.

## 1.7.0

* Cuts rokct.ai's landing page height on a phone by laying its feature cards
  out as ONE swipeable row instead of a column of ten. Ray, 2026-09-09, after
  the same change landed on supacharge.app: "why rokctai didnt benefit from
  the change?"
* It did not benefit because the sections are NOT SHARED. base_sdk holds only
  the landing HOST - the page, the orchestrator, the `page-sections.ts`
  registry and the hero - and every content section belongs to the home SDK
  (`base/nextjs/templates/components/custom/landing/page-sections.ts` says so
  in as many words). Supacharge's cards are lms_sdk's components and
  rokct.ai's are this SDK's, so lms_sdk 1.8.0 could not reach them however it
  was written. This is that change made here, in this SDK's own files.
* `components/custom/landing/agent-card-row.ts` is the mechanism: one
  exported class string, `AGENT_CARD_ROW`, that a card grid adds to the grid
  it already has - not a special case written into each section. Every
  utility in it is behind Tailwind's `max-sm:`, so the whole row compiles
  into a single `@media not all and (min-width: 640px)` block and there is no
  declaration outside it that could reach a larger screen.
  * A class string rather than lms_sdk's `.sc-row` stylesheet rule, because
    that SDK already ships `landing/lms-theme.css` for Supacharge's tokens
    and this one ships no CSS at all. Every section here is Tailwind; the row
    is Tailwind too, rather than becoming this SDK's first and only
    stylesheet plus an import seam to carry it.
  * Sized and snapped like the plan scroller `pricing.tsx` already runs a
    section away - `snap-x snap-mandatory` over a card at 85% of the row with
    centre snap - so rokct.ai has ONE scroller pattern rather than a second
    one that looks almost like the first.
  * Two deliberate departures from `pricing.tsx`. The scrollbar is actually
    hidden here: `pricing.tsx` asks for that with a `no-scrollbar` class that
    is defined nowhere in this SDK or the shell, so only its inline
    `scrollbarWidth` reaches Firefox while webkit still draws base_sdk's
    yellow thumb (`app/styles/rokct-scroll.css`) under the row;
    `[&::-webkit-scrollbar]:hidden` is the rule that class is missing. And
    there is no `scroll-snap-stop: always` - lms_sdk's row pins every swipe
    to one card, `pricing.tsx` does not, and with ten feature cards a fling
    that can cross several beats nine separate swipes.
* `all-features-section.tsx` is the ONLY section that takes it, because it
  was the only stacked card grid on the page. Ten cards, each a 120px image
  over a title, is about 2 200px of column - roughly a third of the whole
  landing page and by far the tallest thing on it; as a row it is one card
  high. Its grid drops the `grid-cols-1` it no longer needs and pins
  `sm:grid-cols-1` in its place, because its first column break is `md:` and
  that `grid-cols-1` was also holding the 640-767px band.
* Left alone, and why: `chat-section`, `social-section` and `workflow-section`
  are already embla carousels one card wide on a phone; `pricing` is already
  a horizontal snap scroller; `logos` and `testimonials-section` are already
  marquees; `copied-pricing` is a fixed-height card fan you click through,
  not a stack; `faq-section` is a collapsed accordion, already short, and a
  row of expanding panels would fight itself; `floating-nav` is chrome and
  `agent-opportunities` is a list of result rows, not cards. Converting any
  of them would have made the page worse, not shorter.
* Desktop and tablet are untouched, and mechanically so: compiled with the
  shell's own Tailwind 3.4.19, every declaration on the grid is identical
  before and after at 640, 700, 767, 768, 900, 1024, 1100, 1280, 1440 and
  1920px. No base_sdk change and no new seam - the floor is unchanged at
  `>= 1.10.0`.

## 1.6.0

* rokctapp's floating nav renders base_sdk 1.10.0's optional nav badge.
  `LandingNavItem` grew `badge?: "new" | "soon"`; `floating-nav.tsx` now
  draws it as a pill in the hover tooltip beside the label, in the shape
  rokct.ai's header menu has always used (9px, bold, uppercase, tight
  tracking, full radius) and the shell's own `primary` token rather than
  the header's hard-coded `bg-yellow-400` - the same nav in lms_sdk is
  Supacharge orange, and neither should be nailed to the other's accent.
  The badge word joins the button's `aria-label`, since the pill only
  appears on hover.
* No section of this SDK sets a badge, so rokctapp's landing page is
  unchanged: every entry is still `{ id, label }` and renders exactly as
  before. This is the renderer, so that a rokctapp section CAN say it.
* Requires base_sdk >= 1.10.0 for the field to exist.

## 1.5.0

* Holds the hero's chat box and registers it into base_sdk 1.7.0's hero form
  slot. Ray, 2026-09-08: "no hero work same way as landing, they need to be
  injected like generic profile, chat box is for chat related stuff, i think
  if agent sdk is home it inject that chat" - the generic hero now carries
  no input of its own, only a slot, and the home SDK that owns chat puts the
  chat box there. rokctapp's composed hero renders the same DOM as before:
  the box moved, byte for byte, it did not change.
  * `components/custom/landing/agent-hero-form.tsx`: the search-style input,
    its typewriter placeholders (the hero copy's plus every registered
    section's), the submit (the registered sections if any, else the hero
    copy's `fallbackHref`) and the results the sections registered in
    `components/custom/landing/hero-sections.ts` render under the input -
    exactly the markup base_sdk's `hero.tsx` had up to 1.6.0. That registry
    is now loaded and rendered by this box rather than by the hero; the
    hero-sections integration for `agent-opportunities` is unchanged. What
    the hero still needs - that the visitor is using the box, that results
    are showing, the headline words the sections add - goes back through
    the `HeroFormProps` callbacks (`onFocusChange`, `onActiveChange`,
    `onHeadlineWordsChange`).
  * Registered with one `integrations` line at
    `// @rokct-sdk-hero-form-start` in
    `components/custom/landing/hero-form.ts`,
    `{ id: "agent-chat", load: () => import("@/components/custom/landing/agent-hero-form") }`,
    the same one-marker contract as the hero-sections, hero-copy, nav and
    compose-flag entries; `hero-form.ts` joins `requires`.
  * Order-safe against base_sdk: the form types its props structurally
    instead of importing `hero-form.ts`, so a shell composed with this
    version and a base_sdk older than 1.7.0 still type-checks - the
    installer skips the integration with a "target not found" line, the
    file is installed but unused, and the hero keeps its own box. So this
    lands before core's base_sdk 1.7.0, and nothing changes on rokct.ai in
    between.

## 1.4.0

* Holds rokctapp's landing page sections and registers them into base_sdk
  1.5.0's generic landing host. Ray, 2026-09-03: "each home sdk holds its
  own landing page", "similar to profile in dart" - base_sdk keeps the page,
  the orchestrator, the section registry and the hero; the home SDK keeps
  the content. base_sdk's `components/custom/landing-content.tsx` names no
  section; it loads whatever is registered in
  `components/custom/landing/page-sections.ts`, so this half contributes
  one `integrations` line per section after
  `// @rokct-sdk-page-sections-start`,
  `{ id: "<file>", load: () => import("@/components/custom/<file>") }`, the
  same one-marker contract as the hero-sections, nav and compose-flag
  entries, in page order (the installer anchors each line after the
  previous one). That registry, base_sdk's `landing-config.ts` and
  `app/actions/base/landing.ts` join `requires`; base_sdk composes first.
  * Section templates on the shell's own paths (the composer overwrites the
    shell copies; the markup is the shell's), each with a default export
    and a `meta` export carrying its `order` and floating-nav entries:
    `floating-nav.tsx` (order -1: renders before the hero as a fixed
    overlay and receives the whole nav from the page), `logos.tsx` (20, no
    nav stop), `social-section.tsx` (30, `social`),
    `all-features-section.tsx` (40, `features`), `workflow-section.tsx`
    (50, `workflow`), `pricing.tsx` (60, anchor `pricing-original`; takes
    the page's prefetched `plans` and keeps the category tab state itself),
    `copied-pricing.tsx` (70, `pricing`), `faq-section.tsx` (80, `faq`) and
    `testimonials-section.tsx` (90, `testimonials`) - the shell's landing
    order, with the chat section at 10.
  * `components/custom/landing/agent-landing-config.ts` holds every word,
    image, link and price on those sections (`AGENT_LANDING_CONFIG`: one
    block per section - `logos`, `social`, `features`, `workflow`,
    `pricing`, `compare`, `faq`, `testimonials`); a `null` block hides its
    section, so a host trims the page by editing one file and the
    installer's hash check keeps that edit on later composes. Copy is
    verbatim shell text (one mojibake decode in the FAQ). The plans query
    stays in base_sdk's `landing-config.ts` as `plansQuery`; `pricing.tsx`
    still asks for currency localisation through `pricing.localize`
    (default: the host's `lib/actions/getPricingMetadata.ts`).
  * `components/custom/chat-section.tsx` gains a default export (what the
    registry's dynamic import renders; the named `ChatSection` export
    stays) and a `meta` export with `order: 10` and its floating-nav
    entries (`chat`, `projects`, `crafts`, `research`) - the labels and the
    empty sub-anchors the shell's landing-content.tsx hardcoded now travel
    with the section. Its markup is unchanged.

## 1.3.0

* The agent-specific part of the RokctAI_frontend landing hero and the
  landing chat section move here (Ray, 2026-09-03: "the hero go to base
  and agent, the chat thing to agent"); base_sdk 1.4.0 ships the generic
  hero they plug into.
  * `components/custom/landing/agent-opportunities.tsx` is the hero
    section: the intent pass and the tenders/grants/equity results panel
    that used to sit inside the shell's `components/custom/hero.tsx`,
    behaviour unchanged, with the type filter moved fro