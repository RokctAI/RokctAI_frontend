## Unreleased

* feat(login): the two-factor code at sign-in (queue item 253). A right password whose sign-in needs a code from an authenticator app (core pulsar/two_factor_login.py; always at the platform address) now opens a code step in the sign-in card instead of failing, and the code finishes the sign-in through api.user.verify_login_otp at the same site. Both sign-in pages use it (components/custom/two-factor-step.tsx, new install). Wrong code asks again; an expired challenge or too many wrong codes go back to the password. First sign-in offers the set-up link and key. New words auth.two_factor_* (English, Afrikaans). A sign-in with no code is unchanged. Version left for the coordinator to set. Built by Claude Duet (why: the hub's web panel signs in at the platform address after the switch to one site).

## 1.19.0

* feat(session): a tenant sign-in reads the business's SDK list from Pulsar (api.system.my_sdks) and keeps it as `session.user.sdks`, read again every 10 minutes, so base_sdk 1.74.0 menus leave out the links of SDKs its plan does not list (Ray 2026-12-19: "So in one site you will also hide buttons in nextjs?"). No answer leaves it unset and every link shows. Built by Claude Duet.

## 1.18.0

* feat(register): a `cards` field type (big choice cards, one picked) and
  `hiddenWhen` on any extra field, so a home SDK can ask "a business or my
  life?" and drop the company fields for life (Ray 2026-12-10). Existing
  configs are unchanged.

## 1.17.0

* perf(cache): the signup-source cookie is written by the browser
  (components/custom/session-provider.tsx) on the first page, no longer by
  middleware.ts on every first request. Signed-out pages now carry no
  Set-Cookie, so the VPS ingress can cache them (bots crawling public pages
  were rendering every page fresh). `sourceCookieHeader` is renamed
  `sourceCookie` and the cookie is no longer HttpOnly (it only says where the
  visitor came from). register() reads it exactly as before.

## 1.16.0

* chore(db): drop chat saving (Ray 2026-12-07: "No one need chat savings
  anymore, they came from template"). Migration `0002_drop_chat_storage`
  drops the `Chat` table and `User.apiKey`, `apiSecret`, `isOnboarded` and
  `onboardingData`. Chats and onboarding live in the shared Sticks engine.
  The local `User` row keeps only the email-to-tenant-site link, so the
  tenant API secret is no longer stored in Postgres in plaintext.
  `TenantLinkLogin` / `TenantLinkRegistration` carry only `siteName`.
  Pairs with agent_sdk 1.33.0 and RokctAI_frontend dropping their chat code.

## 1.15.0

* feat(register): record where a visitor came from. middleware.ts sets one
  first-party cookie on the first request (landing host and path, an outside
  referrer, utm tags; app/(auth)/signup-source.ts), register() passes it to the
  provisioner as `source`, and the default provisioner sends it to the site as
  `signup_source`. Sites that do not know the field ignore it.

## 1.14.0

* feat(register): a provisioner may answer `status: "payment"` with a hosted
  checkout (`url` + `fields`); the register page posts the visitor straight to
  it, so a paid plan is paid for before anything is made (Sticks web sign-ups
  pay with PayFast first, Ray 2026-11-27). New keys `auth.taking_you_to_payment`
  and `auth.continue_to_payment` (EN + AF).

## 1.13.0

* feat(i18n): 16 hardcoded screen labels, headings, buttons,
  placeholders and empty-state lines in 4 files now go through
  `t("auth.<key>")` from `@/app/lib/i18n`. The copy ships in
  `app/lib/i18n/sdk/auth.json` (English and Afrikaans), which the host's
  compose step registers (RokctAI_frontend#229).

## 1.12.1

- Inputs on the login and register cards are bordered (`border-input` on `bg-background`) instead of borderless `bg-muted`, so they read in any site shell.
- The mark above the card comes from `SiteShellLogo` in `components/custom/site-shell.tsx` (default: the `BrandLogo` seam), so a home SDK shows the same logo its header does.

## 1.12.0

* **The auth pages wear the site's own header and footer.** Login, register
  and forgot-password render inside `SiteShell`
  (`components/custom/site-shell.tsx`) instead of importing base's generic
  `Header`. auth_sdk installs the default, that same `Header` above the page,
  so a site without a home SDK shell looks as before. A home SDK ships its own
  `site-shell.tsx` with the same `SiteShell` export; the installer keeps the
  home SDK's copy whatever the compose order.

## 1.11.0

* **The header's Log in / Sign up come from this SDK** (Ray, 2026-11-01:
  "we just moving login and signup buttons to injection"). base_sdk 1.60.0's
  header renders an empty slot instead of its own pair; auth_sdk installs
  `components/custom/auth/header-auth-buttons.tsx` and registers it at
  `components/custom/landing/header-auth.ts`
  (`// @rokct-sdk-header-auth-start`). It draws exactly what the header drew:
  on the bar a "Log in" link and a "Sign up" pill, in the burger panel two
  stacked buttons that close the panel on a tap, with the auth pages' popup
  handlers and base's classes (or the header's own `classes`). A
  `dataMode="local"` shell gets no pair (`showsHeaderAuth`, moved here from
  the header). A shell without auth_sdk now shows no pair at all.
* Requires base_sdk >= 1.60.0; `components/custom/landing/header-auth.ts`
  and `components/custom/landing/header-menu.ts` join `requires`. On an
  older base the integration target is missing and the installer logs it
  and goes on.

## 1.10.2

* **The portal login's footer carries the site credit.** It read "© 2025 <platform>. All rights reserved." (a fixed year). It now reads `© <year> <site name> · Built with ♥ by ROKCT` (Ray, 2026-10-31: "all site will be copyright sitename then built with love (as heart) by ROKCT"), drawn by base_sdk 1.54.0's `SiteCredit` with the current year, `PLATFORM_NAME` as the site name and the heart a `role="img"` named "love", in the footer's own `text-xs text-gray-500`. `components/custom/site-credit.tsx` joins `requires` (base_sdk >= 1.54.0).

## 1.10.1

* **A login does not depend on the local database.** The tenant-link lookup (`resolveLink`) and the save after a login (`rememberLogin`) run in their own `try` blocks in `auth.ts`. With no `POSTGRES_URL`, or a database that is down, the login goes to the backend and succeeds with the right password, instead of showing "Invalid credentials". A failed save is logged and does not fail the login.

## 1.10.0

* **Web sign-up can ask for a role, as the apps do.** A link to
  `/register?role=seller` signs the new account up as a seller (the hidden
  `app_role` field, `APP_ROLE_FIELD`, in the default register config). The
  default provisioner sends it as `register_user`'s `app_role`. The backend
  grants only Seller at sign-up and ignores anything else, so a plain
  `/register` still makes a plain account. A seller then sees the merchant
  dashboard for their own pending shop. A home SDK with its own `fields`
  keeps the role link by listing `APP_ROLE_FIELD`.

## 1.9.0

* **Sign-up brings the visitor back to where they were.** `/login` and
  `/register` take `?next=<same-site path>`, and once the account is signed
  in or created the visitor lands on that path instead of the home page.
  Ray's case: a Reel viewer opens a tender, has to sign up first, and must
  not lose the tender. `app/(auth)/return-to.ts` (`safeReturnPath`) honours
  only a path on this site: no other host (`//x`, `/\x`, a scheme), no
  control characters or backslashes, not an auth page, at most 512
  characters. The links between login and register keep it, and an already
  signed-in visitor opening either page with it goes straight there.

## 1.8.4

* **The one native login call says why it bypasses the gateway.** Ray's
  rule: every client call goes through `rokct.platform.api` unless there is
  no other way. The standard (control-site) branch of `auth.ts` still posts
  to `/api/method/login`, because it needs Frappe's `sid` Set-Cookie for the
  follow-up `control:get_my_subscription` read, and `platformCall` returns
  only the body while `api.user.login` issues API keys, not a `sid`. A
  one-line `// bypasses gateway:` comment now sits above it, and a test
  requires that comment on any raw `/api/method/` fetch in `auth.ts`. The
  PaaS branch already logs in through the gateway. No behaviour change.

## 1.8.3

* **`next build` type-checks again.** `verifyRegistrationEmail` read
  `result.message` inside `if (!result || ...)`, where `result` is possibly
  null (TS18047 under Next 16's type check). It now reads `result?.message`.

## 1.8.2

* **Web password login works again.** `api.user.login` answers through
  `api_response` (`{ data, message: "Logged In", status_code }`, no
  `status` flag), so the credentials check `result.status !== true`
  rejected every login. It now accepts a body with status_code below 400
  and an access token. The login's `refresh_token` is now kept on the
  session (`session.user.refreshToken`), which `refreshTokens()` reads.
* **A wrong emailed code is rejected.** `verifyRegistrationEmail` checked
  `status === false`, but `api.user.verify_email_code` answers a wrong code
  with HTTP 200 and `status_code: 401`; it now fails on status_code >= 400.

## 1.8.1

* **`next build` type-checks again under stricter shell tsconfigs.**
  `app/(auth)/actions.ts` (two places) and
  `app/(auth)/register-provision-default.ts` read `target.error` on
  `{ baseUrl: string } | { baseUrl: null; error: string }` after
  `if (!target.baseUrl)`, which does not narrow the union when
  `strictNullChecks` is off. They now narrow with
  `"error" in target ? target.error : ...`, which works under any config.

## 1.8.0

* **Web email sign-up asks for the emailed code.** The default
  provisioner's `api.user.register_user` emails a 6-digit code, and
  `api.user.login` answers 403 "Account not verified" until it is
  entered, so the auto sign-in after registering failed silently and the
  visitor was stuck. The register page now shows a code step when that
  sign-in fails: `verifyRegistrationEmail` (app/(auth)/actions.ts) checks
  the code with users_sdk's guest `api.user.verify_email_code`, signs in
  with the credentials just registered, then continues to the home SDK's
  post-account steps (or straight on, signed in, when there are none). A
  Resend code button calls `api.user.resend_verification_email`.
* **`RegisterOutcome` success gains `verifyEmail`.** A provisioner sets it
  when the site emailed a code and will not sign the account in until it
  is entered; the default provisioner does. It only matters when the
  sign-in fails, so a provisioner answering `signIn: false` (a
  verification mail it handles itself) or one whose sign-in succeeds is
  unchanged. The register action answers `status: "verify_email"` with the
  site name in that case.
* The site resolution the default provisioner used inline is exported as
  `resolveRegisterBaseUrl`, so the code step talks to the same tenant site
  (never the control site) the account was created on.

## 1.7.3

* **The sign-in heading prints the brand, not the address.** Ray,
  2026-09-11: "login register page, no s, full supacharge without
  .school". `app/(auth)/login/login-view.tsx` rendered
  `Welcome to {PLATFORM_NAME}`, and a shell whose name IS its domain -
  supacharge-web sets `PLATFORM_NAME` from `app/site.ts`'s `SITE_NAME`,
  which is the string `supacharge.school` - therefore greeted everyone
  signing in with "Welcome to supacharge.school". The heading now asks
  `brandHeadingLabel(PLATFORM_NAME)` and reads "Welcome to Supacharge":
  the dotted suffix is the address, the stem is the name.
* **A dotted name folds; a name with no dot is returned byte for byte.**
  The new `app/(auth)/login/brand-heading.ts` carries the whole rule and
  imports nothing: the text before the FIRST dot of the trimmed name with
  its first character upper-cased ("a.b.c" is "A", "x." is "X", "ACME.tld"
  stays "ACME"), and the name verbatim when it has no dot or starts with
  one. rokct.ai's `PLATFORM_NAME` is `"Rokct"`, so that shell's heading is
  untouched - `tests/login-heading.test.mts` pins it, undotted name in,
  same string out, for "Rokct", "rokct", "ROKCT", "South River", a padded
  "  Rokct  " and the empty string.
* **The rule is base_sdk's, copied on purpose.** base_sdk owns it as
  `brandStemLabel` in `components/custom/landing/header-menu.ts` (1.39.0,
  on `brandStemOf` from 1.29.0) and its own header renders the bar with
  it. The copy's header comment says why it is a copy rather than an
  import: base_sdk is another repository, so a module importing
  `@/components/custom/landing/header-menu` cannot be staged by this SDK's
  node suites and the one thing that must not regress - an undotted name
  left alone - could not be proven here; `brandStemLabel` is 1.39.0's
  while this SDK declares a floor of base_sdk >= 1.20.0; and
  `components/custom/landing/*` is base's landing seam set, none of which
  this SDK requires. The body is kept identical to base's so the two diff
  cleanly.
* **`/register` needed no change.** Its heading is the register registry's
  own copy (`DEFAULT_REGISTER_CONFIG.copy.title`, "Create account") and
  `register-view.tsx` reads no platform name at all, so there is nothing
  dotted to fold. The remaining `PLATFORM_NAME` interpolation in this SDK
  is the tenant portal's copyright line
  (`components/custom/paas-login.tsx`, "© 2025 {PLATFORM_NAME}. All rights
  reserved."), deliberately left alone: a legal notice names the site, not
  the brand.

## 1.7.2

* **The composed `db/index.ts` asks for TLS again.** It built its client
  from the raw variable - `postgres(process.env.POSTGRES_URL)` - and
  postgres-js derives `ssl = false` from a URL that names no `sslmode`, so
  the login, session and webhook traffic this module serves could reach
  Postgres with no TLS requested at all. The host's own `db/queries.ts`
  already merged `sslmode=require` for the very same variable, so one
  deployment disagreed with itself about whether its database traffic was
  encrypted: the chat path required TLS, everything composed from here did
  not. `db/index.ts` now carries a `withSslMode` helper and hands the
  merged URL to `postgres()`. Measured against postgres-js 3.4.9: a bare
  URL and `?pgbouncer=true&connection_limit=1` both move from
  `ssl = false` to `ssl = "require"`; `?sslmode=require` was already
  `"require"` and stays it; `?sslmode=disable` stays `false`, because an
  operator who has chosen a mode keeps it. Idempotent, and no other
  parameter is touched.
* **Merged through the URL's own parser, never appended.**
  `${POSTGRES_URL}?sslmode=require` adds a SECOND `?` whenever the value
  already carries a query string - the normal Neon/Supabase shape - and
  the driver folds it into the last parameter it saw, which is how
  `ssl = "require?sslmode=require"` (an unrecognised TLS mode, so full
  certificate verification is demanded) and a corrupted
  `connection_limit = "1?sslmode=require"` happen. The helper is a
  deliberate DUPLICATE of the host's rather than an import of it:
  `db/queries.ts` is not in this SDK's `requires` and belongs to the host,
  so the template has to stand alone in a repo where that file does not
  exist. The body is kept identical to the host's copy so the two diff
  cleanly and stay in step. Its `catch` leaves nothing without TLS:
  postgres-js runs the value through `new URL()` in its own `parseUrl`, so
  a string the helper cannot parse the driver cannot parse either, and it
  raises its own `Invalid URL`.
* **`db/migrate.ts` is knowingly left inconsistent.** It sits in the same
  directory with the same raw-string pattern and is deliberately not
  changed: it runs during the host's build, those builds currently
  succeed, and that success is the only evidence anyone has that Postgres
  is reachable. Changing the one path that demonstrably works is not worth
  the risk to a deploy in the same release that fixes the paths that do
  not.

## 1.7.1

* **`middleware.ts` type-checks again.** 1.7.0 imported `NextRequest` with
  `import type` and then constructed one (`new NextRequest(request, {
  headers })`) on the tenant-host branch: a type-only import is erased at
  runtime, so that branch threw `ReferenceError: NextRequest is not
  defined` the first time a tenant host resolved, and `tsc --noEmit` on a
  composed host failed with five errors (TS1361 on the constructor, TS2345
  / TS2339 around the gate). `NextRequest` is now a value import, and the
  NextAuth gate is typed as the `NextMiddleware` it is called as -
  next-auth 5.0.0-beta.30's `auth` carries no `(NextRequest,
  NextFetchEvent)` overload, so TypeScript had been resolving the call to
  the `Promise<Session | null>` one and reading the pass-through's
  `headers` off a `Session`. Behaviour is otherwise unchanged; no file
  other than `middleware.ts` moves.

## 1.7.0

Requires base_sdk >= 1.20.0 (`app/services/base/tenant-host-control.ts`).

* **The tenant-host switch.** `middleware.ts` asks base_sdk's
  `resolveTenantSiteForRequest` which tenant site, if any, the host a request
  arrived on belongs to - a custom domain a tenant pointed at this
  deployment, resolved at the control site and cached; never a non-public
  host, never the configured site's own host, never thrown. With NOTHING
  resolved the request is handed to NextAuth exactly as before: the
  storefront. With a site: the request goes on with the
  `x-rokct-tenant-site` header set; `/` and `/landing` are REWRITTEN to
  `/login` (the URL stays); `/register` is REDIRECTED to `/login`; every
  other path keeps today's path/role logic with the header. NextAuth's gate
  runs first on every path, so a signed-in user still lands on their
  dashboard from `/`; the switch only reshapes the gate's pass-through
  answers, and its cookies travel on the replacement. The decision is pure
  and tested: `app/(auth)/tenant-host.ts` (`TENANT_LOGIN_PATH`,
  `TENANT_HOME_PATHS`, `TENANT_REGISTER_PATHS`, `tenantHostDecision`,
  `isPassThrough`, `resolveTenantSite`).
* **`/login` is one path with two forms.** `app/(auth)/login/page.tsx` is a
  server switch: with a `site_name` query parameter (it wins) or the
  forwarded header it renders the tenant portal login
  (`components/custom/paas-login.tsx`, which takes the site as a
  `tenantSite` prop when the query names none and posts to
  `https://<site>` and nowhere else); otherwise the platform's own sign-in,
  now `login/login-view.tsx` - the client page this file used to be, moved
  verbatim. The `login` action falls back to the header when the form
  named no site. Unknown hosts never render a portal against the control
  site: without a resolved site there is no portal.
* **The register registry** (Ray, 2026-09-09: "register is not fitting for
  all, what rokct need is not what all needs, any home sdk need to inject
  what it needs, just like dart auth sdk has"). The Dart auth SDK owns the
  register FLOW and nothing product-specific: the home SDK flips
  `AuthRegistrationConfig` flags through a manifest integration at the
  installed shell's `// @auth-registration-config` placeholder, contributes
  post-account steps (`RegistrationStep`: visible, skippable, content)
  through its manifest `registration_steps` list into
  `@generated-registration-steps`, and extends completion at
  `@registration-complete-hook`. Mirrored here as two one-marker,
  single-answer registries in `tenant-link.ts`'s shape:
  * `components/custom/auth/register-registry.ts`
    (`// @rokct-sdk-register-start`; one line,
    `{ id: "<sdk>-register", load: () => import("@/components/custom/auth/<file>") },`):
    a `RegisterConfig` - `enabled` (false: the register page redirects to
    `TENANT_LOGIN_PATH`, the tenant host's own path), `copy` (title,
    subtitle, cta, signInPrompt, signInLabel), `fields` (`RegisterField`:
    name, label, type, placeholder, required, defaultValue, `fromQuery`,
    autoComplete, hint, options, `loadOptions`, span) rendered after the
    account fields by `auth-form.tsx`, and `steps` (`RegisterStep`: id,
    label, skippable, `load` -> a component taking `next`, `skip`, `email`,
    `siteName`) run one after another by `register/register-view.tsx` once
    the account exists. `loadRegisterConfig()` answers the first entry that
    loads, laid over `DEFAULT_REGISTER_CONFIG`.
  * `app/(auth)/register-provision.ts`
    (`// @rokct-sdk-register-provision-start`; one line,
    `{ id: "<sdk>-register-provision", load: () => import("@/app/(auth)/<file>") },`):
    a `RegisterProvisioner` whose `provision(submission)` - email, password,
    firstName, lastName, `values` (every extra field by name), `tenantSite`
    - answers a `RegisterOutcome`: `success` with an optional `signIn`
    (email, password, siteName, extra) and `message`, or `failed` /
    `user_exists` / `invalid_data` with `error`. A separate server-side
    file so no server module is reachable from the client-safe config.
  * With NOTHING registered: auth_sdk's own register page - first name,
    last name, email, password, the platform's words - and the default
    provisioner `app/(auth)/register-provision-default.ts`: the platform's
    guest `api.user.register_user` on the tenant site the request is for
    (the Dart `AuthRepository`'s own sign-up call), then a sign-in. Never
    the control site.
  * **Moved OUT of auth_sdk**, for agent_sdk to inject through the two
    registries in a later release: everything `register()` and
    `auth-form.tsx` carried inline for one product - company and tenant
    provisioning at the control site under a platform administrator's keys
    (`control:provision_service_subscription`,
    `control:provision_new_tenant`, the `adminCredentials` read), the plan
    select and the `?plan=` prefill, the industry catalogue
    (`getIndustries()`, gone from `actions.ts`), the country and currency
    lookup (`get_pricing_metadata`), the voucher and the service-plan
    domain, and the plan-dependent auto-login rule.
    `lib/actions/getSubscriptionPlans.ts` stays installed (other files may
    import it) but nothing in auth_sdk reads it any more.
  * `register/page.tsx` is now a server component that reads the config,
    redirects when register is off, and prefills `fromQuery` fields from
    the URL; the form itself still server-renders as ordinary HTML.
* **The local user row is still written on register.** Moving the
  provisioning out did not move the persistence with it: after ANY
  provisioner succeeds - the default or an injected one - `register()`
  links the account locally through the shell's tenant link exactly where
  1.6.0 did (after provisioning, before the auto-login, unconditionally):
  `app/(auth)/register-link.ts` `linkRegisteredAccount()` writes the email
  and the site (the outcome's `siteName`, else the tenant site the request
  came from) with the 1.6.0 onboarding record through
  `loadTenantLink().linkRegistration()`. That row is the multi-tenancy store
  (Ray, 2026-09-08): it maps a user to the base URL they came from, a later
  login only updates it, and whether anything is written stays the
  per-shell `ROKCT_TENANT_LINK` choice - never a deletion. A provisioner
  never sees the local store.
* `README.md` (new): the host switch, the register contract and a worked
  example. `tests/` (new): `test_manifest.py` in base_sdk's style, and two
  node suites it runs - `tenant-host.test.mts` (a resolved host rewrites
  `/` and `/landing` and redirects `/register`, every other path passes;
  pass-through detection; query-over-header site resolution) and
  `register-registry.test.mts` (nothing injected is the default page;
  an injected config replaces copy, fields and steps; an injected
  provisioner replaces the default; `enabled: false` is not offered),
  and `register-link.test.mts` (the local row is written after a
  provisioner succeeds, for the outcome's site, else the request's).

## 1.6.0

* **Login and register no longer decide for themselves that the answer is a
  local Postgres row.** Three things the credentials flow needs have nothing to
  do with authenticating anybody: which tenant site an email signs in against
  when the form named none, where the keys and site a login produced get
  remembered, and which platform administrator a registration provisions
  under. All three were hardcoded to the drizzle store this SDK installs -
  `db.select()` on `User` inside `Credentials.authorize()`, `db.update()` after
  it, `db.select()` on `GlobalSettings` in `register()` and `getIndustries()`,
  and the insert/update on `User` that register ends with. They now go through
  `app/(auth)/tenant-link.ts`, a one-marker first-wins registry in the shape
  base_sdk's `hero-form.ts` and `plans-query.ts` established: an SDK installs a
  module whose default export is a `TenantLink` and registers it with one line
  at `// @rokct-sdk-tenant-link-start`,
  `{ id: "<sdk>-tenant-link", load: () => import("@/app/(auth)/<file>") },`.
  `loadTenantLink()` answers the first entry that loads.
* **The Postgres path is the DEFAULT and is not going anywhere.** It moved
  verbatim into `app/(auth)/tenant-link-database.ts` - the same queries, in the
  same order, with the same conditions, including the detail that a login only
  ever UPDATEs a row that already exists. With nothing registered and
  `ROKCT_TENANT_LINK` unset that is what answers, so **rokctai_frontend is
  unchanged**: it still looks every login's site up in Postgres, still writes
  the refreshed keys back, still reads its admin keys off `GlobalSettings`, and
  still needs a live database for `db:migrate` before `next build`. The local
  store is the multi-tenancy feature - it maps a user to the base URL they came
  from - and the seam exists so a single-tenant shell can opt out, never so
  this path can be deleted.
* **A single-tenant shell can now be database-free, with one line of its own
  config.** `ROKCT_TENANT_LINK=single-tenant` selects
  `app/(auth)/tenant-link-single.ts`, which imports neither `@/db` nor drizzle
  nor postgres. Both built-ins are reached by dynamic import precisely so that
  selecting one does not evaluate the other. It answers the site from
  base_sdk's kernel resolver - `envBaseUrl()` in
  `app/services/base/tenant-hosts.ts`, the
  `ROKCT_BASE_URL` -> `NEXT_PUBLIC_ROKCT_BASE_URL` -> `NEXT_PUBLIC_FRAPPE_URL`
  chain every other service in the shell already reads, rather than a second
  mechanism of this SDK's own - and makes the two local writes deliberate
  no-ops: `User.siteName` and `User.onboardingData` exist so a deployment with
  many backends can remember which one a user belongs to, and where there is
  exactly one the row would record a constant. The authoritative user record
  lives on the tenant site either way. A host sets the variable the
  compile-time way, through `env` in its own `next.config.mjs`, because that
  file is host-owned and therefore survives a compose - an SDK-installed file
  does not, as `scripts/compose.sh reconcile_tracked_host_files()` documents.
* **Administrator credentials for a database-free register come from the
  deployment, not from the gateway.** `tenant-link-single.ts` reads
  `ROKCT_ADMIN_API_KEY` / `ROKCT_ADMIN_API_SECRET`. Registration is a guest
  call with no session, so an unauthenticated gateway cmd that handed out
  administrator credentials would be a credential oracle open to the internet;
  and the `GlobalSettings` row the default reads is itself only a cache of "an
  administrator signed in here once". Unset means "not initialized" and
  registration stops with exactly the message an empty `GlobalSettings` row
  produces today, rather than calling the control plane unauthenticated.
* **A shell with no database no longer reports a misconfiguration as "invalid
  credentials".** The site lookup sat inside the `try` whose `catch` returns
  `null`, so on a deployment with `POSTGRES_URL` unset every single login
  failed as a rejected password while the real error - the connection - was
  only ever a server log line. With the single-tenant link selected there is no
  connection to fail, and the first thing that can go wrong is the gateway
  login call itself.
* **New requirement: `app/services/base/tenant-hosts.ts`** (base_sdk's kernel
  resolver, for `envBaseUrl()`). Added to the manifest's `requires`, not its
  `installs`: every composed shell already has it, because base_sdk installs
  its whole `src/services` surface there and composes before this SDK.
* `install.py` is unchanged, so the composer's pinned installer digest is
  unchanged.

## 1.5.0

* **`/register` shipped a literally blank page, and this fixes it.** The whole
  page sat inside `<Suspense fallback={null}>` because `RegisterPageInner`
  calls `useSearchParams()` to read `?plan=`. A client component that reads
  `useSearchParams()` makes Next bail its enclosing Suspense boundary out to
  client rendering during static prerendering, so the only thing that reached
  the HTML was that boundary's fallback - and the fallback was `null`. The
  served document for `/register` contained zero `<form>` elements, zero
  `<input>` elements, a `<div hidden></div>` and a
  `BAILOUT_TO_CLIENT_SIDE_RENDERING` template: a blank white page until the JS
  bundle downloaded and executed, and a blank page forever if it did not.
  `useSearchParams()` is now confined to `PlanFromQuery`, a leaf that renders
  `null` and hands the value up, wrapped in its own boundary. The bailout is
  confined with it, so the registration form server-renders as ordinary HTML.
  The page-level boundary is kept but its fallback is now a real card-shaped
  skeleton rather than `null`, so a future hook that bails lands on a
  placeholder instead of blanking the route again.
  `components/custom/auth-form.tsx` gained a one-line
  `useEffect` that syncs `activePlan` when `selectedPlan` arrives after the
  first render - `useState(selectedPlan || "Free")` reads its initial value
  once, so without it the deep link `/register?plan=X` would have silently
  stopped preselecting the plan.
* **The auth screens are theme-token driven, so every shell themes itself.**
  Login and register hardcoded Rokct's indigo/purple: `bg-gradient-to-r
  from-indigo-600 to-purple-600` on both submit buttons, an indigo/purple
  gradient behind the login logo, `text-indigo-600` links, and the
  `border-indigo-500/20 ring-indigo-500/10 focus-visible:ring-indigo-500`
  voucher field in `auth-form.tsx`. A host's `--primary` was already correct
  and already served - it was simply painted over, because a gradient is a
  `background-image` and renders on top of `.bg-primary`'s
  `background-color`. Every one of those is now the token: `bg-primary` /
  `hover:bg-primary/90` / `text-primary-foreground` on the buttons (the
  gradient is gone, not restyled - leaving it would overpaint again),
  `text-primary` on links and the voucher label, `border-primary/20` and
  `focus-visible:ring-ring` on the voucher input. The surrounding chrome moved
  off raw greys onto `bg-background`, `bg-card`, `border-border`,
  `text-foreground` and `text-muted-foreground` for the same reason: the
  hardcoded `bg-gray-50` / `bg-white` / `text-gray-900` card ignored the host's
  own light/dark tokens.
  `components/custom/submit-button.tsx` no longer forces `text-white` on every
  submit button; `components/ui/button.tsx`'s default variant already supplies
  `text-primary-foreground`, and the hardcoded white made a light-primary shell
  unreadable.
  **This is a visible change to rokct.ai as well as to supacharge.app.**
  rokctai_frontend composes auth_sdk too, so its login and register now render
  in its own `--primary` instead of the indigo/purple gradient. That is the
  point of the change - each shell themes itself - but it is not confined to
  one product.
* **New requirement: `components/custom/brand-logo.tsx`.** The login page drew
  an inline Lucide "layers" glyph on an indigo gradient - a mark belonging to
  no product - and the register page had no mark at all. Both now render
  `<BrandLogo width={56} height={56} />`. This invents no mechanism: the
  component is an existing host seam that `rokctai_frontend` and
  `supacharge-web` both already ship with an identical prop signature
  (`width`, `height`, `className`, `variant`, `showBadge`, `isCircle`,
  `priority`), so it is added to the manifest's `requires` rather than to its
  `installs`, and each shell shows its own mark with no branching in the SDK.
* **`/forgot-password` is no longer white-on-white.** The placeholder page set
  `text-white` on a container with no background of its own, so it was legible
  only because every shell happened to render it on a dark body. It is now
  `bg-background text-foreground`, which is what makes it survive a host whose
  light theme is actually reachable - `/login` links straight to it.
* **The "Or continue with" divider is gone from the login card.** It labelled
  an empty list: this form ships no OAuth or social provider buttons, so the
  divider sat directly above the "Create an account" link. Restore it in the
  same commit that adds the first provider button.
* The install surface and `install.py` are untouched - `install.py`'s sha256 is
  unchanged, so the protocol's `supacharge.json` / `rokctapp.json` pins still
  hold. `manifest.json` changes only in `version` and in one added `requires`
  entry; no `installs` entry is added, moved or removed.

## 1.4.1

* **`db/index.ts` no longer needs a database to BUILD.** The module read
  `POSTGRES_URL` and constructed the postgres client at import time, throwing
  `POSTGRES_URL environment variable is not set` from module scope. `next build`
  imports it while collecting page data for the auth handler
  (`app/(auth)/api/auth/[...nextauth]/route.ts` -> `app/(auth)/auth.ts` ->
  `@/db`), so any host composing auth_sdk without `POSTGRES_URL` in its BUILD
  environment died with `Failed to collect page data for
  /api/auth/[...nextauth]` - even though nothing needs a database to compile.
  This took supacharge-web's production deploy red on Vercel, where the
  variable is a runtime value and is not present at build time.
  The connection is now created lazily on first use and memoised, so the client
  is still constructed exactly once per process and pooling is unchanged. The
  exported `db` is a transparent proxy around it: callers keep writing
  `db.select()...` / `db.insert()...` with no change at any call site
  (`app/(auth)/auth.ts`, `app/(auth)/actions.ts`,
  `app/services/control/global_settings.ts`).
  **Runtime behaviour is deliberately identical:** the guard still exists and
  still throws the same `Error` with the same message - on the first query
  instead of on import. There is no default connection string and no silent
  fallback; a request that touches the database with `POSTGRES_URL` unset fails
  exactly as loudly as before. Hosts no longer need to feed the build a
  throwaway connection string to get a green build, which is what was masking
  the missing variable in the first place.
* Auth logic, the install surface and `install.py` are untouched (`install.py`
  sha256 is unchanged, so the protocol's `supacharge.json` / `rokctapp.json`
  pins still hold). The only changed file is
  `auth/nextjs/templates/db/index.ts`.

## 1.4.0

* **The templates type-check under a host that does not set
  `typescript.ignoreBuildErrors`.** RokctAI_frontend masks type errors in
  its `next.config.mjs`; the supacharge-web shell does not, and composing
  auth_sdk 1.3.0 into it left `next build` red on four errors inside files
  this SDK installs (host files were clean):
  * `app/(auth)/actions.ts` - the PaaS-provisioning path inserted a `User`
    row without `id`. `db/schema.ts` declares `User.id` as
    `varchar(255).primaryKey().notNull()` with no default ("Matching Frappe
    User ID (Email)", migration 0001), so the insert was both a TS2769 and
    a runtime NOT NULL violation. The insert now sets `id: email`, the same
    value the column's comment and the rest of the auth flow key users by.
  * `components/custom/paas-login.tsx` - `useActionState(login, undefined)`
    passed `undefined` where `login` takes an `ActionState`, and the failure
    toast read `state.message`, a field `ActionState` does not have
    (TS2769 / TS2339 / TS2554). The hook is now typed
    `useActionState<ActionState, FormData>(login, { status: "idle" })` and
    the toast shows `state.error`, the field `login` actually populates.
  No runtime behaviour changes for a working flow: the `idle` initial state
  renders exactly as `undefined` did (both `useEffect` branches check
  `state?.status`), and the failure toast now shows the server's error text
  instead of `undefined`.
* **New install: `components/custom/session-provider.tsx`** - the
  `"use client"` wrapper around `next-auth/react`'s `SessionProvider`,
  byte-identical to RokctAI_frontend's host copy. base_sdk's
  `components/custom/app-sidebar.tsx` and `components/custom/nav/team-switcher.tsx`
  call `useSession()`, which throws (a 500 on `/manager` and
  `/manager/reports`) unless a `SessionProvider` is mounted above them; in
  RokctAI_frontend that provider is a host file mounted by the host's
  `app/layout.tsx`. It is next-auth's provider, so it ships with the SDK
  that owns next-auth. **Host contract (same pattern as the other three
  seams):** the host's `app/layout.tsx` imports
  `{ SessionProvider } from "@/components/custom/session-provider"` and
  wraps the `<body>` children with it; a shell that must build without
  auth_sdk commits a neutral pass-through copy (`return <>{children}</>`)
  that this install overwrites. Composing into RokctAI_frontend overwrites
  its identical committed copy, so nothing changes there.
* `install.py` is untouched (sha256 `b9b0d415...ae21b`, the digest the
  protocol's `supacharge.json` / `rokctapp.json` pin), and both registries
  reference this SDK at `ref: "main"`, so the fix reaches shells on merge
  without a registry re-pin.

## 1.3.0

* **The last hand-rolled platform calls ride the base kernel's gateway
  client.** `app/(auth)/auth.ts` sends the `api.user.login` cmd through
  `platformCall` from `@/app/services/base/platform-gateway` (base_sdk >=
  1.3.0) with `requireAuth: false` and `session: null` — there is no session
  yet, this is the login — plus an explicit `baseUrl`, so the call never
  reads the request scope; `throwOnError` keeps the raw fetch's outcomes (a
  non-2xx answer or a connection failure both end in `return null`, the
  latter still logged as "PaaS Login connection failed").
  `app/(auth)/actions.ts` sends the two provisioning calls as the
  `control:provision_service_subscription` and
  `control:provision_new_tenant` cmds the control app registers, with the
  admin credentials as an explicit `Authorization` header and a 60s timeout
  (the raw fetch had none; provisioning runs well past the client's 10s
  default). A non-2xx answer maps to the same "Service/Tenant Provisioning
  failed" result as before; the response body's `message`, which Frappe only
  sets on success anyway, is no longer read for the error text.
* `get_pricing_metadata` stays on its per-method URL: the control site
  registers no `control:` gateway cmd for it, so it cannot ride the gateway
  yet (noted inline). The session-seam comment in `app/lib/session.ts` now
  names the kernel's `app/services/base/session.ts` reader instead of the
  retired shell helper `app/lib/paas-gateway.ts`. No install, integration,
  requirement or seam changes; `requires` already named
  `app/services/base/platform-gateway.ts`.

## 1.2.0

* **Drop `app/(chat)/page.tsx` from installs; the root route is owned by
  agent_sdk (owner ruling 2026-09-03).** Both auth_sdk and agent_sdk
  installed the same file, so the last SDK composed decided what "/"
  rendered. The template `templates/app/(chat)/page.tsx` is deleted and
  its install entry removed; agent_sdk's installer copies the whole
  `app/(chat)` group (including `page.tsx`), so the route now has exactly
  one owner. No other install, integration, requirement or seam changes.

## 1.1.0

* **The auth templates ride the universal platform gateway instead of
  per-method URLs.** Ports RokctAI_frontend commit `b752351` ("ride
  remaining non-paas per-method calls on the platform gateway", #105) into
  the three templates it touched, so the gateway conversion survives the
  removal of the frontend's own copies of these files:
  * `app/(auth)/actions.ts` - `refreshTokens` posts
    `platformCall("api.auth.refresh", { refresh_token })` (the prefix-free
    auth manifest key) instead of `/api/method/rcore.api.auth.refresh`;
    `getIndustries` rides `platformCall("frappe.client.get_list", ...)`
    with the admin `Authorization` header instead of the per-method URL.
  * `app/(auth)/auth.ts` - the post-login subscription lookup calls
    `platformCall("control:get_my_subscription")` (GET, cookie-authenticated)
    instead of `/api/method/control.control.api.subscription.get_my_subscription`.
  * `lib/actions/getSubscriptionPlans.ts` - fetches
    `platformCall("control:get_subscription_plans", { category })` with
    `cache: "no-store"` instead of the `/api/v1/method/...` URL, and
    validates `{ message }` through the existing zod schema.
* The seed-time fixes carried since 1.0.0 (the `getSubscriptionPlans` and
  `PLATFORM_NAME` imports, the Suspense boundary around `useSearchParams`
  on `/register`) are kept. The deliveryplatform-specific behaviour
  (always-paas login, `/paas/dashboard` landing, trimmed `Message` type,
  `GlobalSettingsRecord` seam type) is unchanged.

## 1.0.0

* Initial nextjs half of auth_sdk (deliveryplatform wave): the app/(auth)
  route group, PaaSLogin form, drizzle/Postgres persistence and the three
  host seams (middleware, session, global settings).
