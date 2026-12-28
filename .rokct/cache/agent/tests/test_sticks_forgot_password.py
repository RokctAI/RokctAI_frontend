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
"""usesticks.com "Forgot password?" (queue item 446) in the Sticks block: installed over auth_sdk's page, every word
in Afrikaans too, the Sticks look, shimmers. Stdlib only: python3 -m unittest discover -s agent/nextjs/tests
"""

import json
import os
import re
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
SDK_ROOT = os.path.abspath(os.path.join(HERE, os.pardir))
STICKS = os.path.join(SDK_ROOT, "templates", "sticks")
VIEW = "app/(auth)/forgot-password/forgot-password-view.tsx"
STEPS = "app/(auth)/forgot-password/use-password-reset.ts"


def read(*path):
    with open(os.path.join(*path), encoding="utf-8") as f:
        return f.read()


class TestSticksForgotPassword(unittest.TestCase):
    def setUp(self):
        self.view = read(STICKS, VIEW)
        self.block = json.loads(read(SDK_ROOT, "manifest.json"))["app_type"]["sticks"]

    def test_the_view_is_installed_and_the_steps_are_auth_sdks(self):
        self.assertIn({"from": "templates/sticks/" + VIEW, "to": VIEW}, self.block["installs"])
        self.assertIn(STEPS, self.block["requires"])
        known = {os.path.splitext(e["to"])[0] for e in self.block["installs"]}
        known |= {os.path.splitext(r)[0] for r in self.block["requires"]}
        for spec in re.findall(r'from "@/([^"]+)"', self.view):
            self.assertIn(spec, known)
        self.assertNotIn("api.user", self.view, "the calls are auth_sdk's")

    def test_the_sign_in_leads_to_it_and_it_leads_back(self):
        login = read(STICKS, "app/(auth)/login/login-view.tsx")
        self.assertIn('<a href={withReturnPath("/forgot-password", next)}>{tx("Forgot password?")}</a>', login)
        self.assertIn('withReturnPath("/login", next)', self.view)

    def test_every_word_has_its_afrikaans(self):
        book = json.loads(read(STICKS, "app/lib/i18n/sdk/sticks.json"))["af"]["__phrases"]
        words = re.findall(r'tx\("([^"]+)"\)', self.view)
        self.assertGreaterEqual(len(words), 18)
        self.assertEqual([w for w in words if w not in book], [])
        # No English left in the page outside tx().
        self.assertEqual(re.findall(r"^\s*[A-Z][a-z]+ [a-z][^<>{}();]*$|\w>[A-Z][a-z]+[^<>{}]*</", self.view, re.M), [])

    def test_the_look(self):
        css = read(STICKS, "components/custom/sticks-auth.css")
        for name in set(re.findall(r"\bsx-[a-z-]+", self.view)):
            self.assertIn("." + name, css, name)
        self.assertNotRegex(css.split('"Forgot password?"', 1)[1], r"#[0-9A-Fa-f]{3,8}\b|rgba?\(|hsla?\(")

    def test_waiting_shimmers(self):
        self.assertIn("<ShimmerMark", self.view)
        self.assertNotIn("animate-spin", self.view)


if __name__ == "__main__":
    unittest.main()
