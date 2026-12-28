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

"""The site's chat (agent_sdk 1.54.0, app_type sticks; base_sdk 1.89.0's docs/site-chat.md): what the Stick may say is what the page says. The module runs
for real under node, with base's own file and what only a shell has stood in."""

import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
TEMPLATES = os.path.join(os.path.dirname(HERE), "templates", "sticks")
ENTRY = "components/custom/landing/sticks-site-chat.ts"
IMPORT = re.compile(r'((?:^|\}|\w)\s*from\s+|import\()"([./@][^"\n]+)"', re.M)
BASE = """
const words = (part) => typeof part === "string" ? [part] : Array.isArray(part) ? part.flatMap(words)
  : part && typeof part === "object" ? Object.entries(part).flatMap(([k, v]) => ["id", "href", "src", "icon", "look", "key"].includes(k) ? [] : words(v)) : [];
export const wordsOf = words;
"""


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def run(script, stand_ins=()):
    """The module and everything of this SDK that it reads, staged flat; what isn't this SDK's is stood in."""
    done, needs = {}, set()

    def stage(path):
        if path in done:
            return done[path]
        done[path] = name = "f%d.ts" % len(done)
        text = re.sub(r"^import type [^;]*;", "", read(path), flags=re.M)

        def there(m):
            spec = m.group(2)
            at = os.path.join(TEMPLATES, spec[2:]) if spec.startswith("@/") else os.path.normpath(os.path.join(os.path.dirname(path), spec))
            found = next((at + end for end in (".ts", ".tsx") if os.path.isfile(at + end)), None)
            return m.group(1) + '"./%s"' % (stage(found) if found else "outside.ts")
        for names in re.findall(r"import \{([^}]*)\} from \"([^\"]+)\"", text):
            needs.update(n.strip().split(" as ")[0] for n in names[0].split(",") if n.strip() and not n.strip().startswith("type "))
        files[name] = IMPORT.sub(there, text)
        return name
    files = {}
    entry = stage(os.path.join(TEMPLATES, ENTRY))
    known = dict(stand_ins)
    files["outside.ts"] = BASE + "".join(
        "export const %s: any = %s;\n" % (n, known.get(n, "() => null")) for n in sorted(needs) if n != "wordsOf") + "export default {} as any;\n"
    files["run.ts"] = 'import * as chat from "./%s";\nconst config = (chat as any).default;\nconsole.log(JSON.stringify(%s));' % (entry, script)
    with tempfile.TemporaryDirectory() as tmp:
        for name, text in files.items():
            with open(os.path.join(tmp, name), "w", encoding="utf-8") as f:
                f.write(text)
        got = subprocess.run([shutil.which("node"), "--experimental-strip-types", "--no-warnings", os.path.join(tmp, "run.ts")], capture_output=True, text=True, timeout=120)
    if got.returncode:
        raise AssertionError(got.stderr[-3000:])
    return json.loads(got.stdout)


def light(colour):
    parts = [int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = (p / 12.92 if p <= 0.03928 else ((p + 0.055) / 1.055) ** 2.4 for p in parts)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


class SiteChat(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.said = run('chat.sticksFacts([{name:"Basic",cost:10,currency:"USD",interval:"Month",trialDays:7,storageGb:1,tenders:false,free:false,year:{cost:100,trialDays:7}},{name:"Team",cost:40,currency:"USD",interval:"Month",trialDays:7,storageGb:20,tenders:true,free:false,year:null}], 17.6, {state:"ready"})', {})
        cls.config = run("config", {})

    def test_it_fits_what_the_server_takes(self):
        self.assertTrue(200 < len(self.said["facts"]) < 24_000)
        self.assertLessEqual(len(self.said["rules"]), 11)
        for line in [*self.said["rules"], *(self.said.get("locked") or {}).values()]:
            self.assertLessEqual(len(line), 300, line)

    def test_it_is_public_so_it_holds_no_address(self):
        text = json.dumps([self.said, self.config])
        self.assertNotRegex(self.said["facts"], r"[\w.+-]+@[\w-]+\.\w|https?://|undefined|null|\[object")
        self.assertNotRegex(text, r"(?i)\bbot\b|by rokct")

    def test_it_says_that_it_is_an_ai(self):
        self.assertTrue(self.config["greeting"].startswith("Hi, I'm {name}, an AI."))
        self.assertEqual(self.config["site"], 'usesticks.com')

    def test_every_look_can_be_read(self):
        for look in (self.config["look"], {**self.config["look"], **self.config["darkLook"]}):
            for on, under in (("onButton", "button"), ("onAccent", "accent"), ("ink", "panel"), ("ink", "ground"), ("ink", "theirs"), ("soft", "panel"), ("soft", "ground")):
                a, b = sorted((light(look[on]), light(look[under])))
                self.assertGreaterEqual((b + 0.05) / (a + 0.05), 4.5, (on, under, look[on], look[under]))

    def test_the_prices_are_the_hubs_in_dollars_and_in_the_pages_rand(self):
        self.assertIn("Basic: US$10 (R 176) a month or US$100 (R 1 760) a year. 7-day free trial. Unlimited Sticks, one shared credit pool. 1 GB for photos and files.", self.said["facts"].replace("\u00a0", " "))
        self.assertIn("Team: US$40 (R 704) a month. 7-day", self.said["facts"].replace("\u00a0", " "))

    def test_without_prices_it_makes_none_up(self):
        facts = run('chat.sticksFacts([], undefined, {state: "none"})')["facts"]
        self.assertIn("The prices can't be read at the moment.", facts)
        self.assertNotIn("$", facts)

    def test_the_pages_made_up_people_stay_out(self):
        for name in ("Thandi", "Kabelo", "Tumi", "Naledi", "Mokoena"):
            self.assertNotIn(name, self.said["facts"])


if __name__ == "__main__":
    unittest.main()
