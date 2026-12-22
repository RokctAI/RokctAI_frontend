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

"""The corporate website's block (app_type corporate, queue item 336).

rokct.ai composes only the one-company page: nothing in the block signs in,
reads a database or calls a hub, and every file it imports is either in the
block, named in "requires", or a package it declares.

Stdlib only. Run: python3 agent/nextjs/tests/test_corporate_block.py
"""

import json
import os
import re
import unittest

SDK = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), os.pardir))
IMPORT = re.compile(r'(?:from\s+|import\(|import\s+)"([^"]+)"')
WEB_APP = re.compile(r"platformCall|platform-gateway|app/\(auth\)|next-auth|@/db|ROKCT_BASE_URL|/login|/register|/handson")


def block():
    with open(os.path.join(SDK, "manifest.json"), encoding="utf-8") as f:
        return json.load(f)["app_type"]["corporate"]


def files():
    """(installed path, source path) of every file the block installs."""
    out = []
    for e in block()["installs"]:
        src = os.path.join(SDK, e["from"])
        if os.path.isdir(src):
            for root, _, names in os.walk(src):
                for n in names:
                    full = os.path.join(root, n)
                    out.append((e["to"] + "/" + os.path.relpath(full, src), full))
        else:
            out.append((e["to"], src))
    return out


class CorporateBlock(unittest.TestCase):
    def test_leaves_out_the_top_level(self):
        self.assertIs(block()["common"], False)

    def test_sources_exist_and_targets_are_unique(self):
        for _, src in files():
            self.assertTrue(os.path.isfile(src), src)
        targets = [t for t, _ in files()]
        self.assertEqual(len(targets), len(set(targets)))
        self.assertIn("app/page.tsx", targets)

    def test_nothing_signs_in_or_calls_a_hub(self):
        for target, src in files():
            if not src.endswith((".ts", ".tsx")):
                continue
            with open(src, encoding="utf-8") as f:
                code = "\n".join(line for line in f if not line.lstrip().startswith(("//", "*", "/*")))
            self.assertIsNone(WEB_APP.search(code), target)

    def test_every_import_is_met(self):
        installed = {os.path.splitext(t)[0] for t, _ in files()} | {t for t, _ in files()}
        required = {os.path.splitext(r)[0].removesuffix("/index") for r in block()["requires"]}
        packages = set(block()["dependencies"]) | {"react", "next"}
        for target, src in files():
            if not src.endswith((".ts", ".tsx")):
                continue
            with open(src, encoding="utf-8") as f:
                for name in IMPORT.findall(f.read()):
                    if name.startswith("@/"):
                        self.assertTrue(name[2:] in installed or name[2:] in required, f"{target}: {name}")
                    elif not name.startswith((".", "node:")):
                        package = "/".join(name.split("/")[: 2 if name.startswith("@") else 1])
                        self.assertIn(package, packages, f"{target}: {name}")

    def test_registry_lines_name_installed_modules(self):
        installed = {os.path.splitext(t)[0] for t, _ in files()}
        for line in block()["integrations"]:
            name = re.search(r'import\("@/([^"]+)"\)', line["replacement"]).group(1)
            self.assertIn(name, installed)
            self.assertIn(line["target"], block()["requires"])


if __name__ == "__main__":
    unittest.main()
