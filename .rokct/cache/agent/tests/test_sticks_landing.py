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

HERE = os.path.dirname(os.path.abspath(__file__))
SDK_ROOT = os.path.abspath(os.path.join(HERE, os.pardir))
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


SHARED_AUTH = {
    "templates/app/(auth)/agent-register-provision.ts",
    "templates/app/(auth)/agent-register-helpers.ts",
    "templates/app/(auth)/agent-register-actions.ts",
    "templates/app/(auth)/agent-onboarding-session.ts",
    "templates/app/(auth)/agent-onboarding-pin.ts",
    "templates/components/custom/auth/agent-verify-pin-step.tsx",
    "templates/app/(auth)/agent-paid-signup.ts",
    "templates/app/(auth)/register/paid/page.tsx",
    "templates/components/custom/auth/agent-paid-signup.tsx",
    "templates/components/custom/hub",
}


class TestSticksBlock(unittest.TestCase):
    def test_the_block_opts_out_of_the_top_level(self):
        self.assertIs(block()["common"], False)

    def test_every_install_source_exists_and_lives_in_the_persona_folder(self):
        targets = []
        for entry in block()["installs"]:
            # Sign-up (queue item 54) reuses rokct.ai's register files as they are.
            self.assertTrue(entry["from"].startswith("templates/sticks/") or entry["from"] in SHARED_AUTH, entry["from"])
            self.assertTrue(os.path.exists(os.path.join(SDK_ROOT, entry["from"])), entry["from"])
            targets.append(entry["to"])
        self.assertEqual(len(targets), len(set(targets)))
        self.assertIn("app/page.tsx", targets)
        installed = {os.path.relpath(os.path.join(r, f), STICKS) for r, _, fs in os.walk(STICKS) for f in fs}
        sources = {e["from"][len("templates/sticks/"):] for e in block()["installs"] if e["from"].startswith("templates/sticks/")}
        self.assertEqual(installed, sources, "every file under templates/sticks is installed")

    def test_registry_lines_are_base_one_line_contract(self):
        lines = {i["placeholder"]: i["replacement"] for i in block()["integrations"]}
        self.assertEqual(
            set(lines),
            {
                "// @rokct-sdk-site-metadata-start",
                "// @rokct-sdk-back-to-top-style-start",
                "// @rokct-sdk-register-start",
                "// @rokct-sdk-register-provision-start",
            },
        )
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
        packages = set(block()["dependencies"]) | {"react", "next", "next/font/google"}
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
                else:
                    self.assertIn(spec, packages, f"{name}: {spec}")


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

    def test_colours_are_the_ad_palette(self):
        css = landing("sticks-landing.css")
        for value in HEX.findall(css):
            self.assertIn(value.upper(), self.ALLOWED, f"{value} is not in the ad-style palette")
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
        self.assertIn('tumi: { style: "cap", colour: "#4E8F3A" }', art, "Tumi's green cap")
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
        self.assertIn("`/download/${platform}`", page)
        self.assertNotIn("releaseUrl", page)
        self.assertNotIn("browser_download_url", page)

    def test_header_has_the_language_toggle(self):
        client = landing("sticks-landing.client.tsx")
        self.assertIn('import { LanguageToggle } from "@/components/custom/language-toggle";', client)
        self.assertIn("<LanguageToggle", client)
        self.assertIn("components/custom/language-toggle.tsx", block()["requires"])

    def test_first_screen_settles(self):
        # Site shots needs a still first screen: no endless CSS animation, and
        # the splash scene (the app's login_hero.dart timeline) plays once and
        # stops at SPLASH_END, with reduced motion going straight there.
        css = landing("sticks-landing.css")
        self.assertNotIn("infinite", css)
        scene = landing("splash-scene.client.tsx")
        self.assertIn("if (v < SPLASH_END) raf = requestAnimationFrame(tick)", scene)
        self.assertIn("prefers-reduced-motion: reduce", scene)

    def test_header_logo_links_home(self):
        self.assertRegex(landing("sticks-landing.client.tsx"), r'<a className="brand" href="/"')

    def test_screens_come_from_the_tour_not_from_here(self):
        pictures = set()
        for root, _, files in os.walk(STICKS):
            for f in files:
                if f.endswith((".png", ".webp", ".jpg", ".jpeg")):
                    pictures.add(os.path.relpath(os.path.join(root, f), STICKS))
        self.assertEqual(pictures, set(), "the Sticks are drawn in code; screens come from the tour")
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

    def test_plan_drops_its_price_on_business_only(self):
        view = self.view()
        self.assertIn("if (!withPrice) return p.name;", view)
        self.assertIn("planLabel(p, rates, code, kind !== \"business\")", view)


class TestSticksUnderNode(unittest.TestCase):
    STAGED = ("sticks-sources.ts", "sticks-landing-config.ts")

    def test_behaviour_under_node(self):
        node = shutil.which("node")
        self.assertIsNotNone(node, "node (22.6+) runs the Sticks suite")
        with tempfile.TemporaryDirectory() as tmp:
            for name in self.STAGED:
                src = landing(name)
                src = re.sub(r'from "\./([a-z-]+)"', r'from "./\1.ts"', src)
                with open(os.path.join(tmp, name), "w", encoding="utf-8") as f:
                    f.write(src)
            shutil.copy(os.path.join(HERE, "sticks-landing.test.mts"), tmp)
            run = subprocess.run(
                [node, "--experimental-strip-types", "--no-warnings", "--test", os.path.join(tmp, "sticks-landing.test.mts")],
                capture_output=True, text=True, timeout=120, cwd=tmp,
            )
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertRegex(run.stdout, re.compile(r"^# fail 0$", re.M))
        self.assertGreaterEqual(int(re.search(r"^# pass (\d+)$", run.stdout, re.M).group(1)), 12)


if __name__ == "__main__":
    unittest.main()
