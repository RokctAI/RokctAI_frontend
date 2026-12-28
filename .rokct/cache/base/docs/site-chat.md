# A chat on a site

One chat for every site, built once. Base holds the button, the sheet, the form and the way to the server. A home SDK says
whose chat it is.

1. Install a module whose default export is a `SiteChatConfig` (`components/custom/landing/site-chat.ts`): the site's name, the
   business, the fixed greeting, the look, and `facts()`: what the site says in public, and the site's own rules for the answers.
2. Register it in the SDK's manifest, at `// @rokct-sdk-site-chat-start` in `components/custom/landing/site-chat.ts`:
   `  { id: "<sdk>-site-chat", load: () => import("@/components/custom/landing/<sdk>-site-chat") },`
3. The owner switches it on in the Sticks app: Tasks, Business, Website chat. Until then nobody sees a button.

Rules that hold everywhere:

- Opening the chat, closing it and an empty message cost nothing: no call but the site's own small "is it on", no chat, no AI.
- `facts()` holds only words that stand on the site. Read prices from where the page reads them, so the two can't differ.
- The visitor's details go to the server with the first question, never to the model.
- The site's privacy policy has the part "The chat on our website" first: until visitors can read it there, the switch in the app says so and stays off.
- The site needs `ROKCT_BASE_URL` (or `SITE_CHAT_URL`) to name the platform. The server finds the business by the site's name.

The server half is `pulsar/pulsar/website_chat.py`, the answers are sticks-server's `website-chat.ts`.
