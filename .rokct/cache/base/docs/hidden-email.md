# Email addresses on public pages

No page that a signed-out visitor can open carries an email address in one piece: not in its HTML, not in its scripts, not in
its data for search engines (Ray 2026-12-23: "Hide emails everywhere then so all sites have it hidden to bots"). The page
carries the name and the site apart and says "help at example.com"; the visitor's browser makes the address and the mail link
from them. It looks the same, a tap opens a mail, a screen reader reads the address.

| What you have | Draw it with |
|---|---|
| One address | `<HiddenEmail name="help" site="example.com" />` from `@/components/custom/hidden-email.client` |
| An address from a setting or the server | `const mail = emailParts(address)`, then `{mail ? <HiddenEmail {...mail} /> : null}` |
| Other words for the link | `<HiddenEmail name="help" site="example.com">Write to us</HiddenEmail>` |
| An address inside a link, a picture of an app, a sign-in to type over | add `link={false}` |
| Words that may hold addresses (a legal text, a tender's contact) | `<EmailText text={words} />` from `@/components/custom/email-text` |
| HTML that may hold them (a blog post) | `<EmailHtml html={cleaned} />` from the same file, after your own cleaning |
| A page title, a description, `alt` | `spokenEmails(words)` from `@/components/custom/landing/hidden-email` |

- Draw `EmailText` and `EmailHtml` from a server component. In a client component the words are sent along as they are.
- In the code write the two parts, never the whole address, or the build puts it in a script.
- Don't put an address in JSON-LD, `llms.txt` or a sitemap.
- Signed-in pages, form fields (`you@example.com`) and mails that the server sends are not covered.
- The house rule `no-plain-email` (RokctAI/shared-workflows `scripts/house_rules/RULES.md`) refuses a change that breaks this.
- It stops programs that read pages and scripts, which is most of them. One that opens the page in a real browser still sees
  what a person sees.
