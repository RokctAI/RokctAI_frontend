# Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
#
# This program is free software: you can redistribute it and/or modify
# it under the terms of the GNU Affero General Public License as published
# by the Free Software Foundation, version 3.
#
# This program is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
# GNU Affero General Public License for more details.
#
# You should have received a copy of the GNU Affero General Public License
# along with this program. If not, see <https://www.gnu.org/licenses/>.

"""agent_sdk 1.25.0: the Sticks website's block (app_type sticks).

What the block is made of and the rules it keeps: only its own files
compose there ("common": false), it owns the root page, it registers the
site metadata and the Back to top style in base's one-line contract, every
file it names exists, its colours are the approved concept's (a black and
white base with the concept's highlight colours on top), its icons are
Remixicon, the footer is base's SiteCredit with no wordmark, the header logo
links to "/", reduced motion is honoured, no phone screen is a picture
committed here (the one picture shipped is the concept's crowd), and the
pure modules behave under node (tests/sticks-landing.test.mts).

Stdlib only. Run: python3 agent/nextjs/tests/test_sticks_landing.py
"""

import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest
import unittest.mock

HERE = os.path.dirname(os.path.abspath(__file__))
SDK_ROOT = os.path.abspath(os.path.join(HERE, os.pardir))
TEMPLATES = os.path.join(SDK_ROOT, "templates")
STICKS = os.path.join(SDK_ROOT, "templates", "sticks")
LANDING = os.path.join(STICKS, "components", "custom", "landing")
IMPORT_RE = re.compile(r'(from\s+|import\()\s*"([^"]+)"')
HEX = re.compile(r"#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b")


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def block():
    with open(os.path.join(SDK_ROOT, "manifest.json"), encoding="utf-8") as f:
        return json.load(f)["app_type"]["sticks"]


def landing(name):
    return read(os.path.join(LANDING, name))


def package_of(spec):
    """The npm package an import comes from: next/link is next's own."""
    return "/".join(spec.split("/")[:2 if spec.startswith("@") else 1])


def css_rules(css):
    """Every (outer @-rules, selector, declarations) of a stylesheet, comments left out."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    css = re.sub(r"@import[^;]*;", "", css)
    rules, outer, text = [], [], ""
    for part in re.split(r"([{}])", css):
        if part == "{":
            outer.append(text.strip())
            text = ""
        elif part == "}":
            head = outer.pop()
            if text.strip():
                rules.append((tuple(outer), head, text.strip()))
            text = ""
        else:
            text = part
    return rules


SHARED_AUTH = {
    "templates/app/(auth)/agent-hub-call.ts",
    "templates/components/custom/auth/agent-sign-up-refusal.ts",
    "templates/components/custom/auth/agent-held-form.ts",
    "templates/components/custom/auth/agent-sign-up-countries.ts",
    "templates/app/(auth)/agent-register-provision.ts",
    "templates/app/(auth)/agent-register-helpers.ts",
    "templates/app/(auth)/agent-register-actions.ts",
    "templates/app/(auth)/agent-onboarding-session.ts",
    "templates/app/(auth)/agent-onboarding-pin.ts",
    "templates/app/(auth)/agent-paid-signup.ts",
    "templates/components/custom/hub",
}

# /funding moved here from rokct.ai (Ray approved the renders 2026-12-08, agent #1041) and still
# reads the opportunities through the two modules that rokct.ai's landing search uses.
SHARED_FUNDING = {
    "templates/lib/agent-opportunity-cards.ts",
    "templates/app/services/public/opportunities.ts",
}


class TestSticksBlock(unittest.TestCase):
    def test_the_block_opts_out_of_the_top_level(self):
        self.assertIs(block()["common"], False)

    def test_every_install_source_exists_and_lives_in_the_persona_folder(self):
        targets = []
        for entry in block()["installs"]:
            # Sign-up (queue item 54) reuses rokct.ai's register files as they are.
            self.assertTrue(
                entry["from"].startswith("templates/sticks/") or entry["from"] in SHARED_AUTH | SHARED_FUNDING, entry["from"]
            )
            self.assertTrue(os.path.exists(os.path.join(SDK_ROOT, entry["from"])), entry["from"])
            targets.append(entry["to"])
        self.assertEqual(len(targets), len(set(targets)))
        self.assertIn("app/page.tsx", targets)
        installed = {os.path.relpath(os.path.join(r, f), STICKS) for r, _, fs in os.walk(STICKS) for f in fs}
        sources = set()
        for entry in block()["installs"]:
            if entry["from"].startswith("templates/sticks/"):
                source = os.path.join(SDK_ROOT, entry["from"])
                # A folder is installed whole, with everything in it.
                files = [os.path.join(r, f) for r, _, fs in os.walk(source) for f in fs] if os.path.isdir(source) else [source]
                sources |= {os.path.relpath(f, STICKS) for f in files}
        self.assertEqual(installed, sources, "every file under templates/sticks is installed")

    def test_registry_lines_are_base_one_line_contract(self):
        lines = {i["placeholder"]: i["replacement"] for i in block()["integrations"]}
        self.assertEqual(
            set(lines),
            {
                "// @rokct-sdk-site-metadata-start",
                "// @rokct-sdk-back-to-top-style-start",
                "// @rokct-sdk-site-chat-start",
                "// @rokct-sdk-register-start",
                "// @rokct-sdk-register-provision-start",
                "// @rokct-sdk-landing-redirect-start",
            },
        )
        # base's old landing at /landing sends people home (Ray 2026-12-19: "/landing seem to be
        # old"). This line is an address, not a file to load.
        self.assertEqual(lines.pop("// @rokct-sdk-landing-redirect-start"), '  { id: "sticks-landing-redirect", to: "/" },')
        for replacement in lines.values():
            self.assertRegex(
                replacement,
                r'^  \{ id: "sticks-[a-z-]+", load: \(\) => import\("@/[a-z/()-]+/sticks-[a-z-]+"\) \},$',
            )
        targets = {e["to"] for e in block()["installs"]}
        for replacement in lines.values():
            module = re.search(r'import\("@/([^"]+)"\)', replacement).group(1)
            self.assertIn(module + ".ts", targets)

    def test_requires_are_not_installed(self):
        targets = {e["to"] for e in block()["installs"]}
        for req in block()["requires"]:
            self.assertNotIn(req, targets)

    def test_imports_resolve_to_installs_requires_or_packages(self):
        targets = {e["to"] for e in block()["installs"]}
        allowed = set(block()["requires"])
        packages = set(block()["dependencies"]) | {"react", "next"}
        for name in os.listdir(LANDING):
            for _, spec in IMPORT_RE.findall(landing(name)):
                if spec.startswith("./"):
                    self.assertTrue(
                        any(t.startswith("components/custom/landing/" + spec[2:] + ".") for t in targets),
                        f"{name}: {spec}",
                    )
                elif spec.startswith("@/"):
                    rel = spec[2:]
                    hits = [t for t in targets | allowed if os.path.splitext(t)[0] == rel]
                    self.assertTrue(hits, f"{name}: {spec}")
                elif spec.startswith("node:"):
                    self.assertTrue(name.endswith(".server.ts"), f"{name}: {spec} is only there on the server")
                else:
                    self.assertIn(package_of(spec), packages, f"{name}: {spec}")


class TestSticksDesignRules(unittest.TestCase):
    # The approved concept's palette (artifact PDm9514Z16ypx8dk3oQQtq):
    # warm paper and ink in light and dark, and its highlight colours.
    # The ad-style page's colours (Ray approved the renders 2026-12-08; the
    # brief's palette), its dark tokens, and the Sticks' shirt colours on
    # the end card's stickers and in the drawings.
    AD_PALETTE = {
        "--paper": "#F6F5F2", "--ink": "#1C1C1C", "--ink2": "#45423C",
        "--go": "#3A8F5C", "--wait": "#E0A21B", "--alert": "#D6453D",
    }
    ALLOWED = {
        "#F6F5F2", "#1C1C1C", "#45423C", "#3A8F5C", "#E0A21B", "#D6453D", "#FFFFFF",
        "#E2DED5", "#141414", "#F3F1EC", "#232220", "#C2BDB3", "#34322E", "#CFCBC2", "#3C3C3C",
        "#4C72B0", "#8A5CC0", "#E8704F", "#B9B4AA", "#EEEBE4", "#2E6B47",
    }
    # Shades that belong to the tender card alone: Ray asked for the card that presses Accept, works
    # and calls the supplier (2026-12-08, agent #1038 and #1040). Nothing else may wear them.
    TENDER_CARD = {
        ".stx .match.is-press .m-yes": {"#22543A"},  # the green button, held down
        ".stx .match .call-ask.is-press .m-yes": {"#22543A"},
        ".stx .match .work li.todo": {"#9A958C"},  # a step still to come
        ".stx .match .work li.todo i": {"#D4D0C8"},
        ".stx .match .call-ask": {"#FFF6E0"},  # the question about the call, then its answer
        ".stx .match .call-ask.is-done": {"#EAF4EE"},
    }

    def test_colours_are_the_ad_palette(self):
        # The colours are in one file, shared with the signed-in pages.
        css = read(os.path.join(STICKS, "components", "custom", "sticks-theme.css")) + landing("sticks-landing.css")
        seen = 0
        for _, selector, declarations in css_rules(css):
            for value in HEX.findall(declarations):
                seen += 1
                colour = value.upper() if len(value) == 7 else "#" + "".join(c * 2 for c in value[1:].upper())
                allowed = self.ALLOWED | self.TENDER_CARD.get(selector, set())
                self.assertIn(colour, allowed, f"{value} on {selector} is not in the ad-style palette")
        self.assertEqual(seen, len(HEX.findall(re.sub(r"/\*.*?\*/", "", css, flags=re.S))), "every colour was looked at")
        for token, value in self.AD_PALETTE.items():
            self.assertIn(f"{token}:{value}", css)
        for rule in (
            ".stx .t-red{background:var(--alert)",
            ".stx .t-green{background:var(--go)",
            ".stx .t-yellow{background:var(--wait)",
            ".stx .btn-go{background:var(--go)",
            ".stx .k-more{background:var(--k-red)",
        ):
            self.assertIn(rule, css)
        art = landing("sticks-art.tsx")
        self.assertIn('tumi: { clothes: "#5AA05A"', art, "Tumi's green")
        icon = read(os.path.join(STICKS, "app", "icon.svg"))
        self.assertEqual(set(HEX.findall(icon)), {"#0A0A0A", "#FFFFFF"})

    def test_scrollbar_is_ink_on_paper_in_both_themes(self):
        css = landing("sticks-landing.css")
        self.assertIn("scrollbar-color:var(--stx-ink) var(--stx-paper)", css)
        self.assertIn("html.dark:has(.stx){ --stx-paper:#141414; --stx-ink:#F3F1EC }", css)

    def test_reduced_motion_is_honoured(self):
        self.assertIn("@media (prefers-reduced-motion:reduce)", landing("sticks-landing.css"))
        self.assertIn('matchMedia("(prefers-reduced-motion: reduce)")', landing("sticks-landing.client.tsx"))

    def test_icons_are_remixicon_only(self):
        for name in os.listdir(LANDING):
            for _, spec in IMPORT_RE.findall(landing(name)):
                self.assertNotIn("lucide", spec)
                self.assertNotIn("heroicons", spec)
                self.assertNotIn("fontawesome", spec)

    def test_footer_has_no_maker_credit(self):
        # Brand rule (Ray): never "by ROKCT", "made by ROKCT" or "Sticks OS".
        page = landing("sticks-landing.tsx")
        footer = page[page.index('<footer className="foot">'):]
        # The last line is base's one site credit (Ray, 2026-12-08: every
        # site uses it): "© <year> Sticks Platforms · Built with ♥ by CORTEX".
        self.assertIn("<SiteCredit", footer)
        self.assertIn('siteName: "Sticks Platforms"', landing("sticks-landing-config.ts"))
        for name in os.listdir(LANDING):
            text = landing(name)
            self.assertNotRegex(text, r'"[^"]*\bby ROKCT\b', name)
            self.assertNotIn("Sticks OS", text, name)
        config = landing("sticks-landing-config.ts")
        self.assertIn('siteName: "Sticks Platforms"', config)
        self.assertNotRegex(config, r'"[^"]*\bbots?\b', "a Stick is never called a bot")
        self.assertIn('STICKS_SITE_NAME = "Sticks"', config)

    def test_downloads_only_go_through_the_site_route(self):
        page = landing("sticks-landing.tsx")
        # downloadHref gives /download/<platform> or nothing (tested under node below).
        for platform in ("android", "windows"):
            self.assertIn(f'href: downloadHref(downloads, "{platform}")', page)
            self.assertIn(f'{platform}: downloadHref(downloads, "{platform}")', page)
        self.assertEqual(set(re.findall(r'href="(/download[^"]*)"', page)), {"/download/android"})
        self.assertNotIn("github.com", page)
        self.assertNotIn("releaseUrl", page)
        self.assertNotIn("browser_download_url", page)

    def test_the_download_pages_say_what_the_device_will_ask(self):
        book = json.loads(read(os.path.join(STICKS, "app/lib/i18n/sdk/sticks.json")))["af"]["__phrases"]
        words, page = landing("get-app-words.ts"), landing("get-app.tsx")
        said = re.findall(r'"((?:[^"\\]|\\.)*[a-z][.:]?)"', words[words.index("export const GET_APP"):]) + re.findall(r'tx\("([^"]+)"\)', page)
        self.assertGreater(len(said), 20)
        for phrase in said:
            if phrase not in ("android", "windows"):
                self.assertIn(phrase, book, phrase)
        self.assertIn("href={`/download/${platform}/file`}", page)
        for platform in ("android", "windows"):
            self.assertIn(f'platform="{platform}"', read(os.path.join(STICKS, "app", "download", platform, "page.tsx")))
        self.assertIn("status: 204", read(os.path.join(STICKS, "app", "download", "[platform]", "file", "route.ts")))

    def test_no_chrome_button_before_the_store_has_the_extension(self):
        # Ray 2026-12-23: "in site chrome button is taking me to repo while
        # extension doesnt exist yet". Every page asks chromeHref (tested under
        # node below), and a menu or row without an address has no Chrome entry.
        for text in (landing("sticks-landing.tsx"), landing("funding.tsx"), read(os.path.join(STICKS, "components", "custom", "site-shell.tsx"))):
            self.assertIn("chrome: chromeHref()", text)
            self.assertNotIn("/download/chrome", text)
        self.assertIn('.filter((p) => p.key !== "chrome" || p.href)', landing("sticks-landing.tsx"))
        self.assertIn('STICKS_HEADER.menu.filter((m) => m.key !== "chrome" || links.chrome)', landing("sticks-landing.client.tsx"))
        route = read(os.path.join(STICKS, "app", "download", "[platform]", "route.ts"))
        self.assertIn('CHROME_STORE_URL : "/"', route)
        self.assertNotIn("releaseUrl", route)

    def test_header_has_the_language_toggle(self):
        client = landing("sticks-landing.client.tsx")
        self.assertIn('import { LanguageToggle } from "@/components/custom/language-toggle";', client)
        self.assertIn("<LanguageToggle", client)
        self.assertIn("components/custom/language-toggle.tsx", block()["requires"])

    def test_first_screen_settles(self):
        # Site shots needs a still first screen: no endless CSS animation there,
        # and the splash scene (the app's login_hero.dart timeline) plays once and
        # stops at SPLASH_END, with reduced motion going straight there.
        # Only the role cards further down keep moving: they wave, type and turn
        # over by themselves (Ray approved both: agent #1034 and #1364).
        endless = [r for r in css_rules(landing("sticks-landing.css")) if "infinite" in r[2]]
        self.assertTrue(endless)
        for outer, selector, _ in endless:
            self.assertEqual(outer, ("@media (prefers-reduced-motion:no-preference)",), selector)
            for one in selector.split(","):
                self.assertTrue(one.strip().startswith(".stx .role-card "), one)
        page = landing("sticks-landing.tsx")
        first = page[page.index('className="frame t-paper hero"'):]
        first, below = first.split("</section>", 1)
        for moving in ("role-card", "rokct-marquee"):
            self.assertNotIn(moving, first)
            self.assertIn(moving, below)
        scene = landing("splash-scene.client.tsx")
        self.assertIn("if (v < SPLASH_END) raf = requestAnimationFrame(tick)", scene)
        self.assertIn("prefers-reduced-motion: reduce", scene)

    def test_who_wears_the_v2_look(self):
        # Every Stick starts as v1 and earns v2 for good (Ray 2026-12-25): the pictures the site draws itself wear v2, the
        # Stick pushed in the opening, the newcomer and a business's own Sticks don't, and the chief of staff always does.
        art = landing("sticks-art.tsx")
        looks = dict(re.findall(r"^  (\w+): (\{.*\}),$", art[art.index("export const LOOKS"):art.index("} satisfies Record")], flags=re.M))
        roles = set(re.findall(r'\{ look: "(\w+)"', landing("sticks-landing-config.ts")))
        self.assertEqual({k for k, v in looks.items() if "v2: true" not in v}, {"castA", "castB", "castC", "coffee", "newcomer"})
        self.assertTrue(roles and roles <= set(looks))
        self.assertEqual(re.findall(r"LOOKS\.(\w+)", landing("splash-scene.client.tsx")), ["coffee", "newcomer"])
        self.assertIn("LOOKS.pusher", landing("splash-man.tsx"))
        self.assertIn("const v2 = /chief of staff/i.test(stick.role);", read(os.path.join(STICKS, "app", "handson", "stick-look.ts")))

    def test_header_logo_links_home(self):
        self.assertRegex(landing("sticks-landing.client.tsx"), r'<At className="brand" href=\{person \? "/handson" : "/"\}')

    def test_screens_come_from_the_tour_not_from_here(self):
        pictures = set()
        for root, _, files in os.walk(STICKS):
            for f in files:
                if f.endswith((".png", ".webp", ".jpg", ".jpeg")):
                    pictures.add(os.path.relpath(os.path.join(root, f), STICKS))
        # The first blog post's cover (Ray 2026-12-13: "Cover is fine", agent #1245) and its share picture (#1251).
        covers = {"public/blog-covers/built-on-rakazo.png", "public/blog-covers/built-on-rakazo-share.png"}
        self.assertEqual(pictures, covers, "the Sticks are drawn in code; screens come from the tour")
        self.assertIn("raw.githubusercontent.com/${STICKS_APP_REPO}/main/${STICKS_TOUR_DIR}", landing("sticks-sources.ts"))


class TestSticksSignUpRows(unittest.TestCase):
    """Queue 80 (Ray 2026-12-15): typing in Company name must not shrink it."""

    def css(self):
        return read(os.path.join(STICKS, "components", "custom", "sticks-auth.css"))

    def view(self):
        return read(os.path.join(STICKS, "app", "(auth)", "register", "register-view.tsx"))

    def test_the_right_hand_box_being_typed_in_gets_the_wide_share(self):
        css = self.css()
        self.assertIn(".stx .sx-row:has(> .sx-field:last-child:focus-within){grid-template-columns:2fr 3fr}", css)
        # The old rule named Email alone, so Company (also a row's right-hand box) got 2fr.
        self.assertNotIn('input[name="email"]:focus', css)

    def test_a_row_with_one_box_spans_the_row(self):
        self.assertIn(".stx .sx-row > .sx-field:only-child{grid-column:1 / -1}", self.css())

    def test_a_month_reads_pm_on_the_prices_row(self):
        # Ray 2026-12-22: "the a month is sometimes two rows. just use "/pm"".
        for root, _, files in os.walk(STICKS):
            for name in files:
                if name.endswith((".ts", ".tsx", ".json")):
                    self.assertNotIn('"a month"', read(os.path.join(root, name)), name)
        self.assertIn(".stx .plan-price{white-space:nowrap}", landing("sticks-landing.css"))
        self.assertIn(".stx .sx-price{white-space:nowrap}", read(os.path.join(STICKS, "components/custom/sticks-auth.css")))
        self.assertIn('className="sx-price"', read(os.path.join(STICKS, "app/card/card-view.tsx")))

    def test_a_year_is_a_choice_and_the_month_shows_first(self):
        # Ray 2026-12-23: "i dont see annual prices". Both prices are in the page; the month shows until somebody picks.
        page, css = landing("sticks-landing.tsx"), landing("sticks-landing.css")
        self.assertIn("useState(false)", landing("sticks-landing.client.tsx").split("function PlanPeriod", 1)[1][:200])
        self.assertIn(".stx .plans-by[data-per=month] .by-year,.stx .plans-by[data-per=year] .by-month{display:none}", css)
        self.assertIn('button(yearlyPlan(p.name), "by-year")', page)
        book = json.loads(read(os.path.join(STICKS, "app/lib/i18n/sdk/sticks.json")))["af"]["__phrases"]
        for english in ("Monthly", "Yearly", "How you pay", "/year", "12 months for the price of {months}", "{plan}, yearly"):
            self.assertIn(english, book)
            self.assertIn('"%s"' % english, landing("sticks-landing-config.ts"))

    def test_plan_drops_its_price_on_business_only(self):
        view = self.view()
        self.assertIn("if (!withPrice) return p.yearly ? fill(tx(STICKS_PRICING.yearName), { plan: p.plan }) : p.name;", view)
        self.assertIn("planLabel(p, rates, code, kind !== \"business\")", view)


class TestBlogCard(unittest.TestCase):
    def test_card_keeps_the_dark_words_of_its_white_card(self):
        # Queue item 382: the card took the page's ink, which is nearly white in dark mode, on a white card.
        self.assertIn(".stx .match{background:#FFFFFF;color:#1C1C1C;", landing("sticks-landing.css"))
        rules = re.findall(r"\.blog-(?:card|sum)[^{}]*\{([^}]*)\}", landing("blog.css"))
        self.assertGreaterEqual(len(rules), 4)
        for rule in rules:
            self.assertNotRegex(rule, r"(?:^|;)color:")
            self.assertNotRegex(rule, r"(?:^|;)background")


class TestWhiteBoxesInDarkMode(unittest.TestCase):
    """A box that stays white in both themes brings its own dark words (queue items 382 and 435): the page's ink is
    nearly white in dark mode."""

    NO_WORDS = (".stx .phone", ".stx .apps-stack li", ".stx .plan-choice")  # the last one's two buttons have their own

    def test_every_white_box_sets_a_dark_colour(self):
        seen = 0
        for name in ("sticks-landing.css", "funding.css", "blog.css"):
            for _, selector, body in css_rules(landing(name)):
                if selector.startswith(".dark") or selector in self.NO_WORDS:
                    continue
                if not re.search(r"(?:^|;)background:#(?:fff|FFFFFF)(?:;|$)", body):
                    continue
                seen += 1
                own = dict(d.split(":", 1) for d in body.split(";") if ":" in d)
                colour = own.get("color", "").replace("var(--ink)", own.get("--ink", "the page's ink"))
                self.assertIn(colour, ("#1C1C1C", "#1E1A17"), f"{name}: {selector}")
        self.assertGreaterEqual(seen, 4)

    def test_buttons_on_a_white_box_keep_the_light_ink(self):
        rules = {sel: body for name in ("sticks-landing.css", "funding.css") for outer, sel, body in css_rules(landing(name)) if not outer}
        for selector in (".fund-offer", ".stx .plan"):
            self.assertIn("--ink:#1C1C1C;--paper:#F6F5F2;", rules[selector], selector)
        self.assertIn("border:1.5px solid currentColor", rules[".stx .fund-expand"])

    def test_the_grey_role_card_is_lighter_in_dark_mode(self):
        rules = {sel: body for _, sel, body in css_rules(landing("sticks-landing.css"))}
        self.assertEqual(rules[".dark .stx .role-card.k5 .role-back"], "--k:#C2BDB3")


class TestSticksSignUpTerms(unittest.TestCase):
    """The form says that whoever makes an account accepts the terms; the hub is told which texts (queue item 1098)."""

    def test_the_sites_own_server_names_the_texts_whatever_the_browser_sent(self):
        provision = read(os.path.join(STICKS, "app/(auth)/sticks-register-provision.ts"))
        self.assertIn("values: { ...submission.values, plan, terms: acceptedTerms() }", provision)  # after the browser's own


class TestSticksSignUpRefused(unittest.TestCase):
    """Queue 396: a sign-up that did not go through says so, in both languages, and keeps what was typed."""

    TX = re.compile(r'tx\(\s*"((?:[^"\\]|\\.)+)"')

    def test_every_word_has_its_afrikaans(self):
        book = json.loads(read(os.path.join(STICKS, "app/lib/i18n/sdk/sticks.json")))["af"]["__phrases"]
        refusal = os.path.join(TEMPLATES, "components/custom/auth/agent-sign-up-refusal.ts")
        out = subprocess.run([shutil.which("node"), "--experimental-strip-types", "--no-warnings", "--input-type=module", "-e",
                              "console.log(JSON.stringify((await import(process.argv[1])).REFUSAL_PHRASES))", refusal],
                             capture_output=True, text=True, timeout=60, check=True).stdout
        shown = json.loads(out)
        self.assertGreater(len(shown), 30)
        for path in (os.path.join(STICKS, "app/(auth)/register/register-view.tsx"),
                     os.path.join(STICKS, "components/custom/auth/sticks-paid-signup.tsx")):
            shown += self.TX.findall(read(path))
        page = read(os.path.join(STICKS, "components/custom/auth/sticks-paid-signup.tsx")).split("export default function", 1)[1]
        shown += [s for s in re.findall(r'"([A-Z][^"]+)"', page)]  # chosen by the state it is in
        self.assertEqual([p for p in shown if p not in book and p != "Free"], [])  # Free is the plan's name
        for english in shown:
            self.assertEqual(set(re.findall(r"\{\w+\}", english)), set(re.findall(r"\{\w+\}", book.get(english, english))))

    def test_the_form_keeps_what_was_typed_and_the_reason_is_above_the_button(self):
        view = read(os.path.join(STICKS, "app/(auth)/register/register-view.tsx"))
        self.assertNotIn("action={", view)  # React empties a form after a form action
        self.assertIn('method="post"', view)  # a press before the page is ready never puts the password in the address
        self.assertLess(view.index("<Refusal refusal"), view.index('className="sx-submit"'))
        self.assertNotIn("password", read(os.path.join(TEMPLATES, "components/custom/auth/agent-held-form.ts")).split("*/", 1)[1].split("const KEY", 1)[1])

    def test_the_help_address_is_never_in_one_piece(self):
        """Ray 2026-12-23: "Can email be protected?" Spam programs read what we send, so only the browser puts it together."""
        for folder, _, files in os.walk(TEMPLATES):
            for name in files:
                if name.endswith((".ts", ".tsx", ".json", ".css", ".js", ".mjs")):
                    self.assertNotRegex(read(os.path.join(folder, name)), r"(?i)help(@|%40|&#64;)usesticks", name)
        for page in (landing("foot-links.tsx"), read(os.path.join(STICKS, "app/(auth)/register/register-view.tsx")),
                     read(os.path.join(STICKS, "components/custom/auth/sticks-paid-signup.tsx"))):
            self.assertIn("<HiddenEmail {...STICKS_HELP} />", page)


class TestLegalPages(unittest.TestCase):
    """Ray 2026-12-26: "Give sticks legal docs too". corporate_sdk draws /legal and
    /legal/<id>; this SDK has the texts, links them and gives them the site's own header and foot."""

    def test_the_foot_of_every_page_links_the_terms_and_the_privacy_policy(self):
        config = landing("sticks-landing-config.ts")
        links = config.split("STICKS_FOOTER_LINKS", 1)[1].split("];", 1)[0]
        for href in ("/legal/terms", "/legal/privacy"):
            self.assertIn(f'href: "{href}"', links)
        for page in ("sticks-landing.tsx", "funding.tsx"):
            self.assertIn("<FootLinks />", landing(page))

    def test_sign_up_says_what_you_accept_with_links_beside_the_button(self):
        view = read(os.path.join(STICKS, "app/(auth)/register/register-view.tsx"))
        for href in ("/legal/terms", "/legal/privacy"):
            self.assertIn(f'href="{href}"', view)
        self.assertLess(view.index('className="sx-submit"'), view.index('href="/legal/terms"'))

    def test_legal_pages_stand_in_the_sites_own_frame(self):
        frame = read(os.path.join(STICKS, "components/custom/legal/legal-frame.tsx"))
        self.assertIn("<FundingFrame", frame)
        self.assertIn("export", frame)
        manifest = json.loads(read(os.path.join(os.path.dirname(TEMPLATES), "manifest.json")))
        to = [item["to"] for item in manifest["app_type"]["sticks"]["installs"]]
        self.assertIn("components/custom/legal/legal-frame.tsx", to)
        self.assertIn("components/custom/landing/foot-links.tsx", to)
        self.assertIn("data/legal", to)

    def test_the_texts_are_finished(self):
        folder = os.path.join(STICKS, "data", "legal")
        self.assertEqual(sorted(os.listdir(folder)), ["data-agreement.md", "privacy.md", "terms.md"])
        for name in os.listdir(folder):
            text = read(os.path.join(folder, name))
            self.assertRegex(text, r"\A# .+\n\nVersion of \d+ [A-Z][a-z]+ 20\d\d\.\n", name)
            self.assertNotRegex(text, r"(?i)\{\{|\bTODO\b|\bTBC\b|\bdraft\b|\[[^]]*\](?!\()|orange|\bbot\b|by ROKCT", name)
            self.assertNotRegex(text, r"[\w.]+@[\w.]+", name)
            for link in re.findall(r"\]\(/legal/([\w-]+)\)", text):
                self.assertTrue(os.path.exists(os.path.join(folder, link + ".md")), f"{name} leads to {link}")


class TestFundingKeepsThePlace(unittest.TestCase):
    """Ray 2026-12-22, on "Show more" at usesticks.com/funding: "if they come below why it takes me to
    top of the list?" Next doesn't know that two routes draw /funding: asked for /funding?tenders=18 it asks
    twice and the second time scrolls whatever scroll={false} says. So a move in place names the route
    that draws it. sticks-web's scripts/check-funding.mjs presses the buttons in a real browser."""

    def test_show_more_and_less_go_through_the_component_that_keeps_the_place(self):
        page = landing("funding-list.tsx")
        self.assertIn("<FundingMore", page)
        self.assertNotRegex(page, r"<Link[^>]*href=\{(more|less)Href")
        more = landing("funding-more.client.tsx")
        self.assertIn("onNavigate={move(to, which)}", more)
        self.assertIn("to: withoutPart(to.href)", more)
        self.assertIn("router.push(drawnBy(place.to), { scroll: false })", more)
        self.assertEqual(more.count("router.push("), 1)

    def test_the_buttons_are_not_fetched_ahead_under_the_address_people_see(self):
        self.assertIn("prefetch={false}", landing("funding-more.client.tsx"))

    def test_with_no_script_the_link_lands_on_the_first_new_card(self):
        page = landing("funding-list.tsx")
        self.assertIn("#${cardPart(kind, counts[kind])}`", page)
        self.assertIn("i === n - STEP ? cardPart(kind, i)", page)
        self.assertIn(".fund-card[id]{scroll-margin-top:", landing("funding.css"))

    def test_the_new_line_is_the_chat_s_own_and_its_row_stays(self):
        """Ray 2026-12-23: "that new marker we already have in sticks chat but let it disapear"."""
        css = landing("funding.css")
        self.assertIn(".stx .fund-new{grid-column:1/-1;", css)
        self.assertIn("color:var(--alert);font:800 12px", css)
        self.assertIn(".stx .fund-new.is-gone{opacity:0}", css, "it fades; taking its row away would move the cards")
        self.assertIn("prefers-reduced-motion:reduce){.stx .fund-new{transition:none}", css)
        self.assertIn('word={tx("New")}', landing("funding-list.tsx"))
        self.assertIn('"New": "Nuut"', read(os.path.join(TEMPLATES, "sticks/app/lib/i18n/sdk/sticks.json")))
        line = landing("funding-new.client.tsx")
        self.assertIn("LINE_MS = 6000", line)
        self.assertIn("() => undefined)", line, "a page opened by its address never shows it")

    def test_a_filter_goes_on_and_off_at_the_first_press(self):
        """Agent queue item 556: the chips, Clear and Apply asked for the address people see, so Next asked twice."""
        page, bar = landing("funding-list.tsx"), landing("funding-filter.client.tsx")
        self.assertNotRegex(page, r"<Link[^>]*href=\{(drop|clear)Href")
        self.assertRegex(page, r"<FundingFilterOff[^>]*href=\{dropHref")
        self.assertRegex(page, r"<FundingFilterOff[^>]*href=\{clearHref")
        moves = re.findall(r"router\.push\((\w+)", bar)
        self.assertEqual(moves, ["movedTo", "movedTo"])
        self.assertIn("prefetch={false}", bar)
        self.assertIn("window.history.replaceState(window.history.state", bar)
        self.assertIn('method="get" action={`/funding#${kind}`}', bar, "and it works with no script")

    def test_waiting_shimmers(self):
        more = landing("funding-more.client.tsx")
        self.assertIn("ShimmerMark", more)
        self.assertNotIn("spin", more.lower())


class TestSticksUnderNode(unittest.TestCase):
    STAGED = ("sticks-sources.ts", "sticks-landing-config.ts", "funding-place.ts")

    def test_behaviour_under_node(self):
        self.run_suite("sticks-landing.test.mts", 12)

    def test_the_funding_place_under_node(self):
        self.run_suite("funding-place.test.mts", 9)

    def run_suite(self, suite, at_least):
        node = shutil.which("node")
        self.assertIsNotNone(node, "node (22.6+) runs the Sticks suite")
        with tempfile.TemporaryDirectory() as tmp:
            for name in self.STAGED:
                src = landing(name)
                src = re.sub(r'from "\./([a-z-]+)"', r'from "./\1.ts"', src)
                with open(os.path.join(tmp, name), "w", encoding="utf-8") as f:
                    f.write(src)
            shutil.copy(os.path.join(HERE, suite), tmp)
            run = subprocess.run(
                [node, "--experimental-strip-types", "--no-warnings", "--test", os.path.join(tmp, suite)],
                capture_output=True, text=True, timeout=120, cwd=tmp,
            )
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertRegex(run.stdout, re.compile(r"^# fail 0$", re.M))
        self.assertGreaterEqual(int(re.search(r"^# pass (\d+)$", run.stdout, re.M).group(1)), at_least)


class TestScreensFetch(unittest.TestCase):
    """1.51.0: sticks-web's npm prebuild fetches the page's app screens as plain files. Run for real against a
    made-up app repo on disk."""

    def setUp(self):
        if not shutil.which("node") or not shutil.which("git"):
            self.skipTest("node or git not on PATH")
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.origin, self.host = os.path.join(tmp.name, "origin"), os.path.join(tmp.name, "host")
        for name in ("components/custom/landing/sticks-sources.ts", "scripts/sticks-screens-fetch.mjs"):
            to = os.path.join(self.host, name)
            os.makedirs(os.path.dirname(to), exist_ok=True)
            shutil.copy(os.path.join(STICKS, name), to)
        self.out = os.path.join(self.host, "public", "screens")
        self.steps = re.findall(r'"sticks_([a-z]+)"', re.search(
            r"const SVG_STEPS = \[(.*?)\]", landing("sticks-sources.ts"), re.S).group(1))

    def app(self, files, day=1, visited=None, version="1.0.0"):
        """One tour of the app: what it drew, the pages it visited (all of the page's, unless named) and the app's version."""
        root = os.path.join(self.origin, "RokctAI", "sticks")
        tour = os.path.join(root, "marketing", "tour")
        shutil.rmtree(os.path.join(tour, "screenshots"), ignore_errors=True)
        written = {f"svg/{name}": text for name, text in files.items()}
        for i, step in enumerate(self.steps if visited is None else visited):
            written[f"screenshots/{i:02}-sticks_{step}.png"] = f"{step} on day {day}"
        written["../../version.json"] = f'{{"version": "{version}"}}'
        for name, text in written.items():
            to = os.path.normpath(os.path.join(tour, name))
            os.makedirs(os.path.dirname(to), exist_ok=True)
            with open(to, "w", encoding="utf-8") as f:
                f.write(text)
        self.commit(root, day)

    def commit(self, root, day):
        git = ["git", "-C", root, "-c", "user.name=t", "-c", "user.email=t@t.invalid", "-c", "commit.gpgsign=false"]
        when = f"2026-01-0{day}T12:00:00+00:00"
        for args in (["init", "-q", "-b", "main"], ["add", "-A"], ["commit", "-qm", "tour"]):
            subprocess.run(git + args, check=True, capture_output=True,
                           env={**os.environ, "GIT_COMMITTER_DATE": when, "GIT_AUTHOR_DATE": when})

    def fetch(self):
        env = {**os.environ, "STICKS_SCREENS_GIT_ORIGIN": f"file://{self.origin}", "STICKS_SCREENS_RETRY_MS": "1"}
        return subprocess.run(["node", "--experimental-strip-types", "scripts/sticks-screens-fetch.mjs"],
                              cwd=self.host, env=env, capture_output=True, text=True, timeout=120)

    def test_vector_first_then_the_trimmed_sheet(self):
        sheet = '<svg width="1148.0" height="2056" viewBox="0 0 1148 2056"><rect width="1080.0"/></svg>'
        files = {f"sticks-{step}.vector.svg": f"<svg>{step}</svg>" for step in self.steps[2:]}
        files |= {f"sticks-{step}.clean.svg": sheet for step in self.steps[1:]}
        self.app(files)
        run = self.fetch()
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertEqual(sorted(os.listdir(self.out)), sorted(["index.json", *(f"sticks-{step}.svg" for step in self.steps[1:])]))
        self.assertIn(f"no picture of sticks_{self.steps[0]}", run.stderr, "the one the app has no picture of is named")
        self.assertEqual(read(os.path.join(self.out, f"sticks-{self.steps[2]}.svg")), f"<svg>{self.steps[2]}</svg>")
        self.assertIn('viewBox="34 68 1080 1920" width="1080" height="1920"',
                      read(os.path.join(self.out, f"sticks-{self.steps[1]}.svg")))

    def index(self):
        return json.loads(read(os.path.join(self.out, "index.json")))

    def drawn(self, step):
        return read(os.path.join(self.out, f"sticks-{step}.svg"))

    def test_no_tidying_in_the_background_and_no_stop_when_the_folder_stays(self):
        """28 December 2026: a build of usesticks.com stopped after its pictures were ready. git still wrote in the temporary
        clone while the script took it away."""
        self.app({f"sticks-{step}.vector.svg": f"<svg>{step}</svg>" for step in self.steps})
        real, tools = shutil.which("git"), os.path.join(self.host, "tools")
        os.makedirs(tools)
        with open(os.path.join(tools, "git"), "w", encoding="utf-8") as f:
            f.write(f'#!/bin/sh\necho "$@" >> "{self.host}/asked"\nexec "{real}" "$@"\n')
        os.chmod(os.path.join(tools, "git"), 0o755)
        # A removal that fails as it did there, for the temporary clone only.
        with open(os.path.join(self.host, "stuck.mjs"), "w", encoding="utf-8") as f:
            f.write('import fs from "node:fs/promises"; import { syncBuiltinESMExports } from "node:module";\n'
                    'const rm = fs.rm; fs.rm = async (at, how) => { if (/sticks-screens-[^/]+$/.test(at)) throw Object.assign('
                    'new Error("ENOTEMPTY: directory not empty"), { code: "ENOTEMPTY" }); return rm(at, how); }; syncBuiltinESMExports();\n')
        with unittest.mock.patch.dict(os.environ, {"PATH": tools + os.pathsep + os.environ["PATH"], "TMPDIR": self.host,
                                                   "NODE_OPTIONS": "--import " + os.path.join(self.host, "stuck.mjs")}):
            run = self.fetch()
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertIn("is left behind", run.stderr)
        self.assertEqual(len(self.index()["screens"]), len(self.steps))
        asked = read(os.path.join(self.host, "asked")).splitlines()
        self.assertTrue(asked and all("maintenance.auto=false" in line and "gc.auto=0" in line for line in asked if "submodule" not in line), asked[:3])

    def test_a_new_tour_gives_new_pictures_under_a_new_address(self):
        """Ray 2026-12-28: "why didn't it fetch new ones"."""
        def tour(word):
            return {f"sticks-{step}.vector.svg": f"<svg>{step} {word if step != self.steps[0] else ''}</svg>" for step in self.steps}
        self.app(tour("old"), day=1, version="1.0.0")
        self.assertEqual(self.fetch().returncode, 0)
        before = self.index()["screens"]
        self.assertEqual(sorted(before), sorted(f"sticks_{step}" for step in self.steps))
        self.app(tour("new"), day=2, version="1.0.1")
        run = self.fetch()
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertIn("tour of 2026-01-02", run.stdout)
        self.assertNotIn("the app is at", run.stderr)
        after = self.index()["screens"]
        self.assertIn("new", self.drawn(self.steps[1]))
        self.assertNotEqual(before[f"sticks_{self.steps[1]}"], after[f"sticks_{self.steps[1]}"])
        self.assertEqual(before[f"sticks_{self.steps[0]}"], after[f"sticks_{self.steps[0]}"], "the same picture keeps its address")

    def test_an_old_picture_never_passes_for_a_new_one(self):
        sheet = '<svg width="1148.0" height="2056" viewBox="0 0 1148 2056"><rect width="1080.0"/>%s</svg>'
        gone, failed = self.steps[0], self.steps[1]
        self.app({f"sticks-{step}.vector.svg": f"<svg>{step} old</svg>" for step in self.steps}, day=1)
        files = {f"sticks-{step}.vector.svg": f"<svg>{step} new</svg>" for step in self.steps[2:]}
        self.app(files | {f"sticks-{failed}.clean.svg": sheet % "new"}, day=2, visited=self.steps[1:])
        run = self.fetch()
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertFalse(os.path.exists(os.path.join(self.out, f"sticks-{gone}.svg")), "a page the tour no longer visits")
        self.assertNotIn(f"sticks_{gone}", self.index()["screens"])
        self.assertIn(f"no longer visits sticks_{gone}", run.stderr)
        self.assertIn("new", self.drawn(failed), "a drawing that failed gives the screenshot of the same tour")
        self.assertIn(f"no drawing of sticks_{failed}", run.stderr)

    def test_pictures_behind_the_app_are_said(self):
        self.app({f"sticks-{step}.vector.svg": f"<svg font-family=\"'Roboto'\">{step}</svg>" for step in self.steps}, version="1.0.0")
        root = os.path.join(self.origin, "RokctAI", "sticks")
        with open(os.path.join(root, "version.json"), "w", encoding="utf-8") as f:
            f.write('{"version": "1.0.1"}')
        self.commit(root, 2)
        run = self.fetch()
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertIn("pictures of 1.0.0; the app is at 1.0.1", run.stderr)
        self.assertIn("""font-family="'Roboto', sans-serif\"""", self.drawn(self.steps[0]))

    def test_no_repo_or_no_screens_stops_the_build(self):
        self.assertEqual(self.fetch().returncode, 1)
        self.app({"auth-login.vector.svg": "<svg/>"})
        run = self.fetch()
        self.assertEqual(run.returncode, 1)
        self.assertIn("none of the", run.stderr)
        self.assertFalse(os.path.exists(self.out))


if __name__ == "__main__":
    unittest.main()
