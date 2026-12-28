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

"""base_sdk 1.89.0: the chat on a site (docs/site-chat.md). The rules, the desk and the route run for real under node, and
the page's half is type checked, as test_manifest.py does for the rest of the kernel."""

import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CUSTOM = os.path.join(ROOT, "templates", "components", "custom")
LANDING = os.path.join(CUSTOM, "landing")
APP = os.path.join(ROOT, "templates", "app")
FILES = ("site-chat.ts", "site-chat-desk.ts", "site-chat-heads.ts")

STAND_INS = """
export const chat = { on: true };
export const terms = [{ name: "privacy", title: "How we use your details", disabled: false }];
export const loadSiteChat = async () => (chat.on ? { site: "shop.example" } : null);
export const listPublicTerms = async () => terms;
"""
STUBS = """
declare module "react" {
  export type MouseEvent = { preventDefault(): void };
  export interface RefObject<T> { current: T | null }
  export function useState<T>(first: T | (() => T)): [T, (next: T | ((before: T) => T)) => void];
  export function useEffect(run: () => void | (() => void), on?: readonly unknown[]): void;
  export function useCallback<T>(fn: T, on: readonly unknown[]): T;
  export function useRef<T>(first: T | null): { current: T | null };
  export function useId(): string;
}
declare module "next/navigation" { export function usePathname(): string | null; }
declare module "*.css";
interface Heard { preventDefault(): void; key: string; shiftKey: boolean; nativeEvent: { isComposing: boolean }; target: { value: string } }
interface Attributes { onChange?: (e: Heard) => void; onKeyDown?: (e: Heard) => void; onSubmit?: (e: Heard) => void; onClick?: () => void; [name: string]: unknown }
declare namespace JSX { interface IntrinsicElements { [tag: string]: Attributes } interface Element {} interface IntrinsicAttributes { key?: unknown } }
"""


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


class SiteChat(unittest.TestCase):
    def stage(self, tmp, files):
        for name, text in files.items():
            with open(os.path.join(tmp, name), "w", encoding="utf-8") as f:
                f.write(text)

    def node(self, tmp, test):
        run = subprocess.run([shutil.which("node"), "--experimental-strip-types", "--no-warnings", "--test", os.path.join(tmp, test)],
                             capture_output=True, text=True, timeout=300, cwd=tmp)
        self.assertEqual(run.returncode, 0, run.stdout[-6000:] + run.stderr[-2000:])

    def test_the_desk_and_its_rules(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.stage(tmp, {
                "site-chat.ts": read(os.path.join(LANDING, "site-chat.ts")),
                "site-chat-desk.ts": read(os.path.join(LANDING, "site-chat-desk.ts")).replace('from "./site-chat"', 'from "./site-chat.ts"'),
                "site-chat.test.mts": read(os.path.join(HERE, "site-chat.test.mts"))})
            self.node(tmp, "site-chat.test.mts")

    def test_the_way_to_the_server(self):
        route = read(os.path.join(APP, "site-chat", "route.ts"))
        rules = read(os.path.join(LANDING, "site-chat.ts"))
        self.assertIn("export function privacyLink", rules)
        for old, new in (('import { listPublicTerms } from "@/app/actions/base/legal";', 'import { listPublicTerms, loadSiteChat } from "./stand-ins.ts";'),
                         ('import { loadSiteChat, privacyLink } from', 'import { privacyLink } from'),
                         ("@/app/services/base/gateway-constants", "./gateway-constants.ts"), ("@/app/services/base/tenant-hosts", "./tenant-hosts.ts"),
                         ("@/app/services/base/visitor-call", "./visitor-call.ts"), ("@/components/custom/landing/site-chat", "./site-chat.ts")):
            self.assertIn(old, route)
            route = route.replace(old, new)
        kernel = os.path.join(ROOT, "src", "services")
        with tempfile.TemporaryDirectory() as tmp:
            self.stage(tmp, {"route.ts": route, "site-chat.ts": rules, "stand-ins.ts": STAND_INS,
                             "site-chat-route.test.mts": read(os.path.join(HERE, "site-chat-route.test.mts")),
                             **{n: re.sub(r"(from ['\"]\./[\w-]+)(['\"])", r"\1.ts\2", read(os.path.join(kernel, n)))
                                for n in ("gateway-constants.ts", "tenant-hosts.ts", "visitor-call.ts")}})
            self.node(tmp, "site-chat-route.test.mts")

    def test_the_page_type_checks(self):
        tsc = os.environ.get("ROKCT_TSC") or shutil.which("tsc")
        if not tsc or not os.path.exists(tsc):
            raise unittest.SkipTest("no tsc reachable (set ROKCT_TSC to a tsc binary)")
        with tempfile.TemporaryDirectory() as tmp:
            page = read(os.path.join(CUSTOM, "site-chat.client.tsx")).replace("@/components/custom/landing/", "./")
            self.stage(tmp, {"site-chat.client.tsx": page, "stubs.d.ts": STUBS,
                             **{n: read(os.path.join(LANDING, n)) for n in FILES},
                             "tsconfig.json": json.dumps({"compilerOptions": {
                                 "target": "es2022", "module": "esnext", "moduleResolution": "bundler", "jsx": "preserve", "strict": True, "noEmit": True,
                                 "isolatedModules": True, "skipLibCheck": True, "types": [], "lib": ["es2022", "dom", "dom.iterable"]}, "include": ["*.ts", "*.tsx"]})})
            run = subprocess.run([tsc, "-p", tmp], capture_output=True, text=True, timeout=300, cwd=tmp)
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)

    def test_it_is_installed_whole_and_has_one_marker(self):
        manifest = json.loads(read(os.path.join(ROOT, "manifest.json")))
        installs = {i["from"]: i["to"] for i in manifest["installs"]}
        for name in FILES:
            self.assertEqual(installs["templates/components/custom/landing/" + name], "components/custom/landing/" + name)
        for path in ("components/custom/site-chat.tsx", "components/custom/site-chat.client.tsx", "components/custom/site-chat.css",
                     "app/site-chat/route.ts", "app/site-chat/head/[key]/route.ts", "app/website-chat.json/route.ts"):
            self.assertEqual(installs["templates/" + path], path)
        rules = read(os.path.join(LANDING, "site-chat.ts"))
        self.assertEqual(rules.count("  // @rokct-sdk-site-chat-start\n  // @rokct-sdk-site-chat-end\n];"), 1)

    def test_what_the_stick_may_know_stays_on_the_server(self):
        self.assertNotIn("facts", re.sub(r"^\s*//.*$", "", read(os.path.join(CUSTOM, "site-chat.tsx")), flags=re.M))
        self.assertNotIn("facts", read(os.path.join(CUSTOM, "site-chat.client.tsx")))
        # The page's own code takes only types from the file that names the sites' facts: anything more puts what the
        # server reads into every page, and usesticks.com stops building.
        for path in (os.path.join(CUSTOM, "site-chat.client.tsx"), os.path.join(LANDING, "site-chat-desk.ts")):
            self.assertEqual(re.findall(r"^import (?!type ).*/site-chat\"", read(path), flags=re.M), [], path)


if __name__ == "__main__":
    unittest.main()
