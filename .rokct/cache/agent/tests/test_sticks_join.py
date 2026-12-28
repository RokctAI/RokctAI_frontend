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
"""usesticks.com/join, the page a new person's link opens (queue item 514)."""

import json
import os
import re
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
SDK_ROOT = os.path.abspath(os.path.join(HERE, os.pardir))
STICKS = os.path.join(SDK_ROOT, "templates", "sticks")
VIEW = "app/(auth)/join/join-view.tsx"


def read(*path):
    with open(os.path.join(*path), encoding="utf-8") as f:
        return f.read()


class TestSticksJoin(unittest.TestCase):
    def setUp(self):
        self.view = read(STICKS, VIEW)
        self.block = json.loads(read(SDK_ROOT, "manifest.json"))["app_type"]["sticks"]

    def test_the_view_is_installed_and_the_steps_are_auth_sdks(self):
        self.assertIn({"from": "templates/sticks/" + VIEW, "to": VIEW}, self.block["installs"])
        known = {os.path.splitext(e["to"])[0] for e in self.block["installs"]}
        known |= {os.path.splitext(r)[0] for r in self.block["requires"]}
        for spec in re.findall(r'from "@/([^"]+)"', self.view):
            self.assertIn(spec, known)
        self.assertNotIn("api.user", self.view, "the calls are auth_sdk's")

    def test_every_word_has_its_afrikaans(self):
        book = json.loads(read(STICKS, "app/lib/i18n/sdk/sticks.json"))["af"]["__phrases"]
        words = re.findall(r'tx\("([^"]+)"\)', self.view)
        self.assertGreaterEqual(len(words), 14)
        self.assertEqual([w for w in words if w not in book], [])
        for w in words:
            self.assertEqual(sorted(re.findall(r"\{\w+\}", w)), sorted(re.findall(r"\{\w+\}", book[w])), w)

    def test_the_look_is_the_sign_ins(self):
        css = read(STICKS, "components/custom/sticks-auth.css")
        for name in set(re.findall(r"\bsx-[a-z-]+", self.view)):
            self.assertIn("." + name, css, name)
        self.assertIn("<ShimmerMark", self.view)
        self.assertNotIn("animate-spin", self.view)


if __name__ == "__main__":
    unittest.main()
