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

"""usesticks.com's panel (/handson, the Sticks block; Ray 2026-12-22).

Every file is installed and imports only what the block installs, requires or
depends on; the menu file holds the marker the SDKs' own manifests aim at and
no page of its own; every word has its Afrikaans; and the menu's rules hold
under node (tests/panel-menu.test.mts).

Stdlib only. Run: python3 agent/nextjs/tests/test_sticks_panel.py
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
PANEL = os.path.join(STICKS, "app", "handson")
LOGIN = os.path.join(STICKS, "app", "(auth)", "login", "login-view.tsx")
IMPORT_RE = re.compile(r'(?:from\s+|import\s+|import\()"([^"]+)"')
SDK_ACCESS = '''export type SdkList = readonly string[] | "*" | null | undefined;
const OWNER: Record<string, string> = { "/handson/all/crm": "crm", "/handson/all/accounting": "erp" };
export const routeAllowed = (sdks: SdkList, url: string) => {
  const owner = Object.entries(OWNER).find(([route]) => url.startsWith(route))?.[1];
  return !owner || sdks == null || sdks === "*" || sdks.includes(owner);
};
'''


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def block():
    return json.loads(read(os.path.join(SDK_ROOT, "manifest.json")))["app_type"]["sticks"]


class TestSticksPanel(unittest.TestCase):
    def files(self):
        return [os.path.join(at, n) for at, _, names in os.walk(PANEL) for n in sorted(names)]

    def test_imports_are_installed_required_or_packages(self):
        known = {os.path.splitext(e["to"])[0] for e in block()["installs"]}
        known |= {os.path.splitext(r)[0] for r in block()["requires"]}
        known.add("components/custom/hub/hub-theme")  # installed with its folder
        packages = set(block()["dependencies"]) | {"react", "next"}
        for path in [LOGIN, *self.files()]:
            for spec in (s.removesuffix(".css") for s in IMPORT_RE.findall(read(path))):
                if spec.startswith("@/"):
                    self.assertTrue(spec[2:] in known or f"{spec[2:]}/index" in known, f"{spec} in {path}")
                elif spec.startswith("."):
                    here = os.path.relpath(os.path.dirname(path), STICKS)
                    self.assertIn(os.path.normpath(os.path.join(here, spec)), known, path)
                elif spec.startswith("node:"):
                    self.assertNotIn('"use client"', read(path), path)
                else:
                    self.assertIn(spec.split("/")[0] if not spec.startswith("@") else spec, packages, path)

    def test_the_menu_file_is_where_the_sdks_put_their_line(self):
        menu = read(os.path.join(PANEL, "sidebar-client.tsx"))
        self.assertEqual(menu.count("// @rokct-sdk-nav-start"), 1)
        self.assertNotIn("href:", menu)
        self.assertNotIn("use client", menu)

    def test_only_the_layout_and_home_read_the_session_and_only_the_visible_pages_leave_the_server(self):
        self.assertIn('import "server-only"', read(os.path.join(PANEL, "person.ts")))
        self.assertNotIn("sidebar-client", read(os.path.join(PANEL, "panel-frame.tsx")))

    def test_every_word_has_its_afrikaans(self):
        book = json.loads(read(os.path.join(STICKS, "app/lib/i18n/sdk/sticks.json")))["af"]["__phrases"]
        for path in [*self.files(), os.path.join(STICKS, "app/credits/paid/page.tsx")]:
            for call in re.findall(r"tx\(([^()]*)\)", read(path)):
                for phrase in re.findall(r'"([^"]+)"', call):
                    self.assertIn(phrase, book, path)
        # Words that reach tx() through a list.
        lists = [("answer/answer-form.tsx", r"const PROBLEMS = \{(.*?)\};"), ("answer/answer-view.tsx", r"const DRAFTS: [^=]+= \{(.*?)\};"),
                 ("people/words.ts", r"const WHY_NOT: [^=]+= \{(.*?)\};"),
                 ("credits/packs.tsx", r"const PROBLEMS = \{(.*?)\};")]
        for name, block_re in lists:
            phrases = re.findall(r': "([^"]+)"', re.search(block_re, read(os.path.join(PANEL, name)), re.S).group(1))
            self.assertGreater(len(phrases), 1)
            for phrase in phrases:
                self.assertIn(phrase, book, name)
        for phrase in ("Home", "To", "Subject", "Portal", "Tender", "Files"):
            self.assertIn(phrase, book)

    def test_the_pages_wear_the_sticks_theme_and_have_no_colours_of_their_own(self):
        # A hex colour, rgb() or hsl() with numbers, or components/ui's bare "40 23% 95%". A size such as 250% 100% is no colour.
        colour = r"#[0-9A-Fa-f]{3,8}\b|rgba?\(|hsla?\(\s*[\d.]|[\d.]+(?:deg)?\s+[\d.]+%\s+[\d.]+%"
        for one in ("#fff", "rgb(0 0 0)", "rgba(0,0,0,.2)", "hsl(40 23% 95%)", "--card:40 23% 95%", "--card:40.5 23.1% 95%"):
            self.assertRegex(one, colour)
        for name in ("panel.css", "home.css", "answer/answer.css", "credits/credits.css", "work/work.css", "people/people.css"):
            self.assertNotRegex(read(os.path.join(PANEL, name)).split("*/", 1)[1], colour, name)
        frame = read(os.path.join(PANEL, "panel-frame.tsx"))
        self.assertIn('import "@/components/custom/sticks-theme.css";', frame)
        self.assertIn('className="panel sticks-theme ', frame)

    def test_the_home_part_file_is_where_the_sdks_put_their_line(self):
        parts = read(os.path.join(PANEL, "home-parts.ts"))
        self.assertEqual(parts.count("// @rokct-sdk-home-start"), 1)
        self.assertNotIn("import(", parts.split("platformParts", 1)[1])

    def test_the_sticks_server_is_read_on_the_server_only_and_its_session_never_leaves(self):
        engine = read(os.path.join(PANEL, "engine.ts"))
        self.assertIn('import "server-only"', engine)
        self.assertNotIn("NEXT_PUBLIC", engine)
        for path in self.files():
            if '"use client"' in read(path):
                self.assertNotRegex(read(path), r'from "\.\.?/engine"', path)
            self.assertNotRegex(read(path), r"animate-spin|Loader", path)  # shimmers, never spinners

    def test_a_page_that_opens_by_itself_brings_its_own_look(self):
        # Coming back from PayFast opens the credits without the home before it, so nothing else has loaded the home's look.
        self.assertIn('import "../home.css";', read(os.path.join(PANEL, "credits", "page.tsx")))
        self.assertIn('from "../home-view"', read(os.path.join(PANEL, "answer", "answer-view.tsx")))

    def test_a_pack_is_added_only_on_the_platforms_word_and_its_order_is_out_of_reach_of_scripts(self):
        order, actions = (read(os.path.join(PANEL, "credits", f)) for f in ("order.ts", "actions.ts"))
        self.assertIn('import "server-only"', order)
        for kept in ("httpOnly: true", "secure: true", 'sameSite: "lax"'):
            self.assertIn(kept, order)
        for way_in in actions.split("export async function ")[1:]:  # both ask who it is before anything else
            self.assertLess(way_in.index("await getPanel()"), re.search(r"payForPack|keptOrder", way_in).start(), way_in)
        self.assertNotRegex(actions, r"credits:|price|amount")  # what it costs and holds is the platform's to say

    def under_node(self, source, suite, passes):
        node = shutil.which("node")
        self.assertIsNotNone(node, "node (22.6+) runs the panel suite")
        with tempfile.TemporaryDirectory() as tmp:
            for name in source.split():
                # node wants the file's whole name; the site's own build goes without it.
                text = re.sub(r'from "\./([\w-]+)"', r'from "./\1.ts"', read(os.path.join(PANEL, name)))
                with open(os.path.join(tmp, os.path.basename(name)), "w", encoding="utf-8") as f:
                    f.write(text)
            shutil.copy(os.path.join(HERE, suite), tmp)
            run = subprocess.run([node, "--experimental-strip-types", "--no-warnings", "--test", os.path.join(tmp, suite)],
                                 capture_output=True, text=True, timeout=120, cwd=tmp)
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertRegex(run.stdout, re.compile(rf"^# pass {passes}$", re.M))

    def test_the_home_writes_amounts_and_days_under_node(self):
        self.under_node("home-format.ts", "panel-home.test.mts", 7)

    def test_a_find_is_named_by_its_work_under_node(self):
        self.under_node("tender-find.ts tender-words.ts", "tender-find.test.mts", 5)

    def test_the_signed_in_pages_wear_the_public_header_and_scrollbar(self):
        # Ray 2026-12-23: "header should be same as when logout", "no theme switch", "small handle of scroll color coded".
        frame = read(os.path.join(PANEL, "panel-frame.tsx"))
        self.assertIn('import { SticksHeader } from "@/components/custom/landing/sticks-landing.client";', frame)
        self.assertIn('import "@/components/custom/landing/sticks-landing.css";', frame)
        self.assertIn('className="stx panel-top"', frame)  # html:has(.stx) colours the scrollbar
        self.assertNotIn("<header", frame)
        self.assertIn("<SticksHeader person=", frame)  # without links: no Get the app (2026-12-24: "I didn't mean use same buttons")

    def test_the_work_pages_write_amounts_and_days_under_node(self):
        self.under_node("work/amounts.ts work/place.ts", "work-pages.test.mts", 6)

    def test_the_people_page_puts_names_in_its_words_under_node(self):
        self.under_node("people/words.ts", "people-page.test.mts", 3)

    def test_only_a_business_s_owner_has_people_in_the_menu(self):
        """The entry asks the server (which lets only the owner in), and the page does so again."""
        self.assertIn("const later = staff ? Promise.resolve([]) : hasPeople()", read(os.path.join(PANEL, "layout.tsx")))
        self.assertIn('import "server-only"', read(os.path.join(PANEL, "people", "people.ts")))

    def test_a_stopped_business_reads_the_right_words_under_node(self):
        self.under_node("pay-words.ts", "unpaid-words.test.mts", 4)

    def test_paying_again_says_what_they_get_and_never_a_debt(self):
        self.under_node("../card/offer.ts", "pay-again-offer.test.mts", 5)
        view = read(os.path.join(PANEL, "../card/card-view.tsx"))
        self.assertIn("{words.offer && <p", view)
        words = json.loads(read(os.path.join(PANEL, "../lib/i18n/sdk/sticks.json")))["af"]["__phrases"]
        for phrase in re.findall(r'"(\{plan\}[^"]+|You start with[^"]+)"', read(os.path.join(PANEL, "../card/offer.ts"))):
            if phrase != "{plan}":
                self.assertTrue(phrase in words, phrase)

    def test_the_credits_page_names_no_minus_before_a_payment(self):
        self.assertIn("now.balance < 0 && day ?", read(os.path.join(PANEL, "credits/page.tsx")))

    def test_the_menu_rules_under_node(self):
        node = shutil.which("node")
        self.assertIsNotNone(node, "node (22.6+) runs the panel suite")
        with tempfile.TemporaryDirectory() as tmp:
            menu = read(os.path.join(PANEL, "menu.ts")).replace("@/components/custom/nav/sdk-access", "./sdk-access.ts")
            for name, text in (("menu.ts", menu), ("sdk-access.ts", SDK_ACCESS)):
                with open(os.path.join(tmp, name), "w", encoding="utf-8") as f:
                    f.write(text)
            shutil.copy(os.path.join(HERE, "panel-menu.test.mts"), tmp)
            run = subprocess.run(
                [node, "--experimental-strip-types", "--no-warnings", "--test", os.path.join(tmp, "panel-menu.test.mts")],
                capture_output=True, text=True, timeout=120, cwd=tmp,
            )
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertRegex(run.stdout, re.compile(r"^# pass 9$", re.M))


if __name__ == "__main__":
    unittest.main()
