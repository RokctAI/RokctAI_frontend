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

"""Contract tests for corporate/nextjs's manifest and its legal pages.

Run from the repository root:

    python3 -m unittest discover -s corporate/nextjs/tests -v

Ray, 2026-09-10: "supa has no terms pages or about page"; "legal pages are
not in corporate sdk?"; "you should look at the dart side if they are not
there yet". The Dart corporate_sdk owns the policy / terms pages and every
auth composition includes it; this half mirrors that. The things that must
never silently drift: every install source exists, the floors on base_sdk
are declared, every entry module a page imports is server-safe (no "use
client" - base's server loader contract), the document page 404s a missing
or disabled document and reads through the ONE seam 1.1.0 extends, and
nothing rendered carries placeholder words. Stdlib only, the shape
base_sdk's own tests/test_manifest.py takes.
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
MANIFEST = os.path.join(SDK_ROOT, "manifest.json")
CHANGELOG = os.path.join(SDK_ROOT, "CHANGELOG.md")
INSTALL_PY = os.path.join(SDK_ROOT, "install.py")
TEMPLATES = os.path.join(SDK_ROOT, "templates")
LEGAL_DIR = os.path.join(TEMPLATES, "app", "legal")
INDEX_PAGE = os.path.join(LEGAL_DIR, "page.tsx")
DOC_PAGE = os.path.join(LEGAL_DIR, "[id]", "page.tsx")
ACTION = os.path.join(TEMPLATES, "app", "actions", "corporate", "legal.ts")
LEGAL_COMPONENTS = os.path.join(TEMPLATES, "components", "custom", "legal")
DOC_VIEW = os.path.join(LEGAL_COMPONENTS, "legal-doc.tsx")
FRAME = os.path.join(LEGAL_COMPONENTS, "legal-frame.tsx")
LOADER = os.path.join(LEGAL_COMPONENTS, "load-legal-doc.ts")
# 1.1.0: the about and team pages and their parts.
ABOUT_PAGE = os.path.join(TEMPLATES, "app", "about", "page.tsx")
TEAM_PAGE = os.path.join(TEMPLATES, "app", "team", "page.tsx")
COMPANY_COMPONENTS = os.path.join(TEMPLATES, "components", "custom", "company")
COMPANY_PAGES = os.path.join(COMPANY_COMPONENTS, "company-pages.ts")
COMPANY_FRAME = os.path.join(COMPANY_COMPONENTS, "company-frame.tsx")
COMPANY_SECTIONS = os.path.join(COMPANY_COMPONENTS, "company-sections.tsx")
MARKDOWN_PARSER = os.path.join(COMPANY_COMPONENTS, "markdown-parser.ts")
MARKDOWN_VIEW = os.path.join(COMPANY_COMPONENTS, "markdown.tsx")
TEAM_GRID = os.path.join(COMPANY_COMPONENTS, "team-grid.tsx")
# 1.3.0: the card count beside the /team title.
TEAM_COUNT = os.path.join(COMPANY_COMPONENTS, "team-count.tsx")
MARKDOWN_TESTS = os.path.join(HERE, "markdown.test.mts")
# 1.2.0: the loader's rule, executed under node against stubs.
LOADER_TESTS = os.path.join(HERE, "load-legal-doc.test.mts")
LEGAL_INDEX_PAGE = INDEX_PAGE
PAGES = (ABOUT_PAGE, TEAM_PAGE, INDEX_PAGE, DOC_PAGE)

BASE_FLOOR = "1.37.0"
# 1.2.0: the site frame (Ray, 2026-09-11 20:44Z: "we have no way to get
# here and its so disconnected to the rest of the site") and the 1.45.0
# index whose bundled slugs the document page now answers.
BASE_147_REQUIRES = (
    "components/custom/landing/site-frame.ts",
    "components/custom/site-frame.tsx",
)
BASE_145_REQUIRES = (
    "app/actions/base/legal.ts",
)
# 1.1.0: the page slot and the site-data reader, each read at its floor.
BASE_138_REQUIRES = (
    "components/custom/landing/landing-page.ts",
    "components/custom/landing/page-sections.ts",
)
BASE_135_REQUIRES = (
    "lib/site-data/read-site-data.ts",
    "lib/site-data/kinds.ts",
)
# The base_sdk 1.37.0 files this SDK reads: each must be a declared
# prerequisite with its floor in the manifest comment.
BASE_134_REQUIRES = (
    "components/custom/landing/legal-links.ts",
    "components/custom/landing/footer-chrome-config.ts",
    "components/custom/footer-chrome.tsx",
)

BLOCK_COMMENT_RE = re.compile(r"/\*.*?\*/", re.S)
LINE_COMMENT_RE = re.compile(r"^\s*//.*$", re.M)
LICENSE_HEAD = "Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD"


def load_manifest():
    with open(MANIFEST, encoding="utf-8") as f:
        return json.load(f)


def untx(src):
    """The source as written before the AF phrase pass (1.44.0) wrapped
    display text in tx(): tx(expr) reads as expr and a {tx("words")} child
    as the words, so assertions about the markup keep reading it."""
    src = src.replace('import { tx } from "@/app/lib/i18n/phrases";\n', "")
    src = re.sub(r'\{" "\}\{tx\((".*?")\)\}\{" "\}', lambda m: " " + json.loads(m.group(1)) + " ", src)
    src = re.sub(r'\{" "\}\{tx\((".*?")\)\}', lambda m: " " + json.loads(m.group(1)), src)
    src = re.sub(r'\{tx\((".*?")\)\}\{" "\}', lambda m: json.loads(m.group(1)) + " ", src)
    src = re.sub(r'=\{tx\((".*?")\)\}', lambda m: "=" + m.group(1), src)
    src = re.sub(r'\{tx\((".*?")\)\}', lambda m: json.loads(m.group(1)), src)
    src = re.sub(r'\btx\(([\w.\[\]"\']+)\)', r"\1", src)
    return src


def read(path):
    with open(path, encoding="utf-8") as f:
        return untx(f.read())


def code_of(path):
    """The source with its comments removed - what the compiler sees."""
    return LINE_COMMENT_RE.sub("", BLOCK_COMMENT_RE.sub("", read(path)))


# 1.4.2: the bundled site fonts (woff2 files and their OFL.txt) are assets,
# not source - the code checks below skip them; the font test checks them.
SITE_FONTS = os.path.join(TEMPLATES, "components", "custom", "site", "fonts")


def template_files():
    for root, _, names in os.walk(TEMPLATES):
        if root == SITE_FONTS or root.startswith(SITE_FONTS + os.sep):
            continue
        for name in names:
            yield os.path.join(root, name)


class TestCorporateNextjs(unittest.TestCase):
    def setUp(self):
        self.manifest = load_manifest()

    # -- identity and installs ------------------------------------------------

    def test_identity_and_version(self):
        self.assertEqual(self.manifest["name"], "corporate_sdk")
        self.assertRegex(self.manifest["version"], r"^\d+\.\d+\.\d+$")
        self.assertIn("sdk_name = 'corporate_sdk'", read(INSTALL_PY))
        self.assertTrue(read(INSTALL_PY).startswith("# " + LICENSE_HEAD))
        # Same shape as the sibling halves: one flat installs list, no
        # app_type persona block but usesticks.com's own (1.8.3, below), no home_sdk claim of its own (1.4.0: the
        # "home" block applies only where a shell flags corporate_sdk home).
        for key in ("installs", "dependencies", "devDependencies", "integrations", "requires", "_comment"):
            self.assertIn(key, self.manifest)
        self.assertEqual(list(self.manifest.get("app_type", {})), ["sticks"])
        self.assertNotIn("home_sdk", self.manifest)
        self.assertEqual(self.manifest["integrations"], [])
        self.assertEqual(self.manifest["dependencies"], {})

    def test_every_install_source_exists(self):
        for entry in self.manifest["installs"]:
            src = os.path.join(SDK_ROOT, entry["from"])
            self.assertTrue(os.path.exists(src), f"missing install source {entry['from']}")

    def test_install_targets_are_unique(self):
        targets = [e["to"] for e in self.manifest["installs"]]
        self.assertEqual(len(targets), len(set(targets)))

    def test_the_legal_pages_and_their_parts_are_installed(self):
        pairs = {(e["from"], e["to"]) for e in self.manifest["installs"]}
        for pair in (
            ("templates/app/legal", "app/legal"),
            ("templates/app/actions/corporate/legal.ts", "app/actions/corporate/legal.ts"),
            ("templates/components/custom/legal/legal-doc.tsx", "components/custom/legal/legal-doc.tsx"),
            ("templates/components/custom/legal/legal-frame.tsx", "components/custom/legal/legal-frame.tsx"),
            ("templates/components/custom/legal/load-legal-doc.ts", "components/custom/legal/load-legal-doc.ts"),
        ):
            self.assertIn(pair, pairs)
        self.assertTrue(os.path.isfile(INDEX_PAGE))
        self.assertTrue(os.path.isfile(DOC_PAGE))

    def test_the_company_pages_and_their_parts_are_installed(self):
        pairs = {(e["from"], e["to"]) for e in self.manifest["installs"]}
        for pair in (
            ("templates/app/about", "app/about"),
            ("templates/app/team", "app/team"),
            ("templates/components/custom/company/company-pages.ts", "components/custom/company/company-pages.ts"),
            ("templates/components/custom/company/company-frame.tsx", "components/custom/company/company-frame.tsx"),
            ("templates/components/custom/company/company-sections.tsx", "components/custom/company/company-sections.tsx"),
            ("templates/components/custom/company/markdown-parser.ts", "components/custom/company/markdown-parser.ts"),
            ("templates/components/custom/company/markdown.tsx", "components/custom/company/markdown.tsx"),
            ("templates/components/custom/company/team-grid.tsx", "components/custom/company/team-grid.tsx"),
        ):
            self.assertIn(pair, pairs)
        for path in (ABOUT_PAGE, TEAM_PAGE, COMPANY_PAGES, COMPANY_FRAME, COMPANY_SECTIONS,
                     MARKDOWN_PARSER, MARKDOWN_VIEW, TEAM_GRID):
            self.assertTrue(os.path.isfile(path), path)
        # No markdown library: the composed shells carry none, and this
        # SDK declares no dependency.
        self.assertEqual(self.manifest["dependencies"], {})
        self.assertNotIn("site_data", self.manifest, "every kind is optional; an absent file is the empty state")

    def test_requires_are_not_installed(self):
        targets = {e["to"] for e in self.manifest["installs"]}
        for req in self.manifest["requires"]:
            self.assertNotIn(req, targets, f"{req} is both required and installed")

    # -- floors ---------------------------------------------------------------

    def test_base_floor_is_declared_on_every_base_134_file(self):
        comment = self.manifest["_comment"]
        requires = set(self.manifest["requires"])
        for path in BASE_134_REQUIRES:
            self.assertIn(path, requires, f"{path} is read but not a declared prerequisite")
            self.assertIn(path, comment, f"{path} has no floor comment")
            self.assertIn(f"base_sdk >= {BASE_FLOOR}", comment[path], path)
        self.assertIn(f"base_sdk >= {BASE_FLOOR}", comment["about"])
        self.assertIn("home_sdk false", comment["about"])
        # 1.1.0: the page slot (1.38.0) and the reader (1.35.0).
        for path in BASE_138_REQUIRES:
            self.assertIn(path, requires, path)
            self.assertIn("base_sdk >= 1.38.0", comment[path], path)
        for path in BASE_135_REQUIRES:
            self.assertIn(path, requires, path)
            self.assertIn("base_sdk >= 1.35.0", comment[path], path)
        self.assertIn("base_sdk >= 1.38.0", comment["about"])
        self.assertIn("base_sdk >= 1.35.0", comment["about"])
        # 1.2.0: the site frame (1.47.0) and the bundled index (1.45.0).
        for path in BASE_147_REQUIRES:
            self.assertIn(path, requires, path)
            self.assertIn("base_sdk >= 1.47.0", comment[path], path)
        for path in BASE_145_REQUIRES:
            self.assertIn(path, requires, path)
            self.assertIn("base_sdk >= 1.45.0", comment[path], path)
        self.assertIn("base_sdk >= 1.47.0", comment["about"])
        self.assertIn("base_sdk >= 1.45.0", comment["about"])
        # Every other prerequisite names who installs it too.
        for req in requires | set(self.manifest.get("home", {}).get("requires", [])):
            self.assertIn(req, comment, f"{req} has no owner comment")
            self.assertRegex(comment[req], r"^(installed by \w+ >= \d+\.\d+\.\d+|host shell)")

    def test_every_import_of_a_base_or_host_file_is_a_declared_prerequisite(self):
        home = self.manifest.get("home", {})
        installed = {e["to"] for e in self.manifest["installs"] + home.get("installs", [])}
        installed_dirs = {t for t in installed if not t.endswith((".ts", ".tsx"))}
        declared = set(self.manifest["requires"]) | set(home.get("requires", []))
        for path in template_files():
            for target in re.findall(r'from "@/([^"]+)"', read(path)):
                candidates = {target, target + ".ts", target + ".tsx"}
                if candidates & installed or any(target.startswith(d + "/") for d in installed_dirs):
                    continue
                self.assertTrue(
                    candidates & declared,
                    f"{os.path.relpath(path, SDK_ROOT)} imports @/{target}, which is neither installed nor required",
                )

    # -- the server-safe contract ---------------------------------------------

    def test_entry_modules_are_directive_free(self):
        """Base's server loader contract: a page and everything it renders
        on the server carries no "use client"; the only directive here is
        the action's "use server"."""
        directive = re.compile(r"""^\s*["']use (client|server)["'];?\s*$""", re.M)
        entries = (INDEX_PAGE, DOC_PAGE, DOC_VIEW, FRAME, LOADER,
                   ABOUT_PAGE, TEAM_PAGE, COMPANY_PAGES, COMPANY_FRAME, COMPANY_SECTIONS,
                   MARKDOWN_PARSER, MARKDOWN_VIEW, TEAM_GRID)
        for path in entries:
            self.assertIsNone(directive.search(code_of(path)), os.path.relpath(path, SDK_ROOT))
        self.assertRegex(read(ACTION), re.compile(r'^"use server";$', re.M))
        self.assertNotRegex(code_of(ACTION), re.compile(r"""^\s*["']use client["']""", re.M))
        for path in entries:
            body = code_of(path)
            for hook in ("useState", "useEffect", "useRef", "usePathname", "window.", "localStorage", "document."):
                self.assertNotIn(hook, body, f"{os.path.relpath(path, SDK_ROOT)} uses {hook}")
        # Nothing this SDK renders sets HTML from a string.
        for path in template_files():
            self.assertNotIn("dangerouslySetInnerHTML", read(path), os.path.relpath(path, SDK_ROOT))
            self.assertNotIn("innerHTML", read(path), os.path.relpath(path, SDK_ROOT))

    def test_document_page_reads_through_the_seam_and_404s(self):
        src = read(DOC_PAGE)
        self.assertIn('import { notFound } from "next/navigation";', src)
        self.assertIn("export async function generateMetadata(", src)
        self.assertIn("export default async function LegalDocPage(", src)
        self.assertIn("params: Promise<{ id: string }>;", src)
        self.assertIn("loadLegalDoc(decodeURIComponent(id))", src)
        self.assertIn("if (!doc) notFound();", src)
        self.assertIn("buildPageMetadata({ title: doc.title })", src)
        self.assertIn("<LegalDocView doc={doc} />", src)
        # The page never reaches the gateway or the action itself: the ONE
        # seam 1.1.0 extends with the data/ fallback is the loader.
        body = code_of(src and DOC_PAGE)
        self.assertNotIn("platformCall", body)
        self.assertNotIn("getPublicTerm", body)
        self.assertNotIn("listPublicTerms", body)
        loader = read(LOADER)
        self.assertIn("export async function loadLegalDoc(slug: string): Promise<LegalDoc | null> {", loader)
        self.assertIn("export async function loadLegalIndex(): Promise<PublicTerm[]> {", loader)
        # 1.2.0: an enabled backend document wins; nothing (or disabled) falls
        # back to the bundled slug - see test_legal_loader_falls_back_to_the_folder.
        self.assertIn("if (doc && !doc.disabled) return doc;", loader)
        self.assertIn("1.1.0", loader)

    def test_index_page_lists_through_the_seam(self):
        src = read(INDEX_PAGE)
        self.assertIn("  const [terms, frame] = await Promise.all([\n    loadLegalIndex(),\n"
                      "    resolveSiteFrame({ plans: [], session, dataMode }),\n  ]);", src)
        self.assertIn("href={legalDocHref(term.name)}", src)
        self.assertIn("{term.title}", src)
        self.assertIn("terms.length === 0", src)
        self.assertIn("buildPageMetadata({ title: DEFAULT_LEGAL_GROUP_LABEL })", src)
        body = code_of(INDEX_PAGE)
        self.assertNotIn("platformCall", body)
        self.assertNotIn("listPublicTerms", body)

    def test_action_is_a_guest_read_that_soft_fails(self):
        src = read(ACTION)
        self.assertIn('"frappe.client.get",', src)
        self.assertIn("{ doctype: LEGAL_DOCTYPE, name: id },", src)
        self.assertIn("{ requireAuth: false },", src)
        self.assertIn("return normaliseLegalDoc(row);", src)
        self.assertIn("return null;", src)
        self.assertIn('import { LEGAL_DOCTYPE } from "@/components/custom/landing/legal-links";', src)
        body = code_of(ACTION)
        self.assertNotIn("export const", body)
        self.assertNotIn("Terms and Conditions", body, "the doctype name is base's LEGAL_DOCTYPE, said once")

    def test_only_a_shells_own_page_is_drawn_as_markdown(self):
        """`data/legal/<slug>.md` gets its headings and lists; what a backend publishes stays text."""
        self.assertIn('{doc.markdown ? (', read(DOC_VIEW))
        self.assertIn('<Markdown source={doc.body}', read(DOC_VIEW))
        self.assertIn("return { name, title, body, disabled };", read(DOC_VIEW))

    def test_a_mail_link_may_be_written_without_its_at_sign(self):
        """`[hello at example.com](email:hello at example.com)`: the address stands in no file in one piece."""
        src = read(os.path.join(os.path.dirname(LEGAL_COMPONENTS), "company", "markdown.tsx"))
        self.assertIn('emailParts(address?.replace(" at ", "@"))', src)
        self.assertIn("{same ? undefined : <Inline nodes={node.children} />}", src)

    def test_renderer_keeps_whitespace_and_is_generic(self):
        src = read(DOC_VIEW)
        self.assertIn("whitespace-pre-wrap", src)
        self.assertIn("max-w-3xl", src)
        self.assertIn("export function normaliseLegalDoc(row: unknown): LegalDoc | null {", src)
        self.assertIn("export function LegalDocView(", src)
        self.assertIn("<h1", src)
        self.assertNotIn("dangerouslySetInnerHTML", src)
        frame = read(FRAME)
        self.assertIn('import { PLATFORM_NAME } from "@/app/config/platform";', frame)
        self.assertIn("legalFooterLinks(terms)", frame)
        self.assertIn("<FooterChromeRow config={config} />", frame)
        self.assertIn("href={LEGAL_ROUTE}", frame)

    def test_nothing_rendered_carries_placeholder_words_or_a_host(self):
        for path in template_files():
            body = code_of(path).lower()
            rel = os.path.relpath(path, SDK_ROOT)
            # 1.4.0: the one origin a local-data site links to is WhatsApp's
            # chat link, built from the number in data/site.json.
            body = body.replace('`https://wa.me/${digits}`', "")
            for word in ("demo", "sample", "example", "lorem", "https://", "http://", "rokct.ai", "supacharge", "south river", "southriver", "musina"):
                self.assertNotIn(word, body, f"{rel} carries {word}")
            self.assertIn(LICENSE_HEAD, read(path), f"{rel} has no licence header")

    # -- 1.1.0: the about and team pages ---------------------------------------

    def test_about_page_reads_the_folder_and_the_slot(self):
        src = read(ABOUT_PAGE)
        self.assertIn('import { hasSiteData, readSiteData, siteDataMode } from "@/lib/site-data/read-site-data";', src)
        self.assertIn('import { pageSectionsFor } from "@/components/custom/landing/landing-page";', src)
        self.assertIn('const about = hasSiteData("about") ? (readSiteData("about") ?? "").trim() : "";', src)
        self.assertIn('pageSectionsFor("about", { plans: [], session, dataMode }),', src)
        self.assertIn("<Markdown source={about} />", src)
        self.assertIn("<CompanySections sections={sections} session={session} dataMode={dataMode} />", src)
        self.assertIn("const empty = about.length === 0 && sections.length === 0;", src)
        self.assertIn("{COMPANY_EMPTY_STATE.about}", src)
        self.assertIn("buildPageMetadata({ title: COMPANY_PAGES.about.label })", src)
        self.assertIn('<CompanyFrame page="about" terms={terms}>', src)
        self.assertIn('export const dynamic = "force-dynamic";', src)
        body = code_of(ABOUT_PAGE)
        for word in ("platformCall", "getPublicTerm", "notFound"):
            self.assertNotIn(word, body)

    def test_team_title_carries_the_card_count(self):
        """1.3.0 (Ray, 2026-10-03: "Team [45]"): the badge sits in the h1,
        starts from the members the page draws and adds what each section
        declares - never a literal number."""
        pairs = {(e["from"], e["to"]) for e in self.manifest["installs"]}
        self.assertIn(("templates/components/custom/company/team-count.tsx",
                       "components/custom/company/team-count.tsx"), pairs)
        page = code_of(TEAM_PAGE)
        h1 = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S).group(1)
        self.assertIn("{COMPANY_PAGES.team.label}", h1)
        self.assertIn("<TeamCount members={members.length} />", h1)
        badge = code_of(TEAM_COUNT)
        self.assertRegex(badge, re.compile(r"""^\s*["']use client["'];""", re.M))
        self.assertIn('closest("[data-team-page]")', badge)
        self.assertIn('querySelectorAll("[data-team-count]")', badge)
        self.assertIn("members +", badge)
        self.assertIn("data-team-count-badge={count}", badge)
        self.assertIn("hidden={count === 0}", badge)
        self.assertNotRegex(badge, r"useState\(\d")

    def test_team_page_reads_the_folder_and_the_slot(self):
        src = read(TEAM_PAGE)
        self.assertIn('import { hasSiteData, readSiteData, siteDataMode } from "@/lib/site-data/read-site-data";', src)
        self.assertIn('const members = hasSiteData("team") ? (readSiteData("team")?.members ?? []) : [];', src)
        self.assertIn('pageSectionsFor("team", { plans: [], session, dataMode }),', src)
        self.assertIn("<TeamGrid members={members} />", src)
        self.assertIn("<CompanySections sections={sections} session={session} dataMode={dataMode} />", src)
        self.assertIn("const empty = members.length === 0 && sections.length === 0;", src)
        self.assertIn("{COMPANY_EMPTY_STATE.team}", src)
        self.assertIn("buildPageMetadata({ title: COMPANY_PAGES.team.label })", src)
        self.assertIn('<CompanyFrame page="team" terms={terms}>', src)
        grid = read(TEAM_GRID)
        self.assertIn('import type { SiteTeamMember } from "@/lib/site-data/kinds";', grid)
        for field in ("member.photo", "member.name", "member.role", "member.links"):
            self.assertIn(field, grid)
        self.assertIn("initialsOf(member.name)", grid)
        self.assertIn('rel="noopener noreferrer"', grid)

    def test_sections_render_with_the_landing_contract(self):
        src = read(COMPANY_SECTIONS)
        self.assertIn('import type { LoadedSection } from "@/components/custom/landing/landing-page";', src)
        self.assertIn('import { LANDING_CONFIG } from "@/components/custom/landing/landing-config";', src)
        for prop in ("id={domId}", "signupUrl={LANDING_CONFIG.signupUrl}", "loginUrl={LANDING_CONFIG.loginUrl}",
                     "session={visitor}", "plans={[]}", "nav={[]}", "dataMode={dataMode}"):
            self.assertIn(prop, src, prop)
        self.assertIn("if (sections.length === 0) return null;", src)

    def test_company_words_are_the_only_words_and_the_empty_states_are_neutral(self):
        src = code_of(COMPANY_PAGES)
        self.assertIn('about: { route: "/about", label: "About" },', src)
        self.assertIn('team: { route: "/team", label: "Team" },', src)
        self.assertIn('about: "There is nothing on this page yet.",', src)
        self.assertIn('team: "No team members have been listed yet.",', src)
        frame = read(COMPANY_FRAME)
        self.assertIn('import { PLATFORM_NAME } from "@/app/config/platform";', frame)
        self.assertIn("legalFooterLinks(terms)", frame)
        self.assertIn("<FooterChromeRow config={config} />", frame)
        self.assertIn('aria-current={key === page ? "page" : undefined}', frame)
        self.assertIn("{terms.length > 0 && (", frame)

    def test_markdown_is_rendered_as_elements(self):
        view = read(MARKDOWN_VIEW)
        self.assertIn('from "@/components/custom/company/markdown-parser"', view)
        self.assertIn("parseMarkdown(source)", view)
        for tag in ("<p ", "<ol ", "<ul ", "<blockquote ", "<pre ", "<hr ", "<strong ", "<em ", "<code "):
            self.assertIn(tag, view, tag)
        self.assertIn('rel="noopener noreferrer"', view)
        parser = read(MARKDOWN_PARSER)
        self.assertIn("export function parseMarkdown(source: string): MarkdownBlock[] {", parser)
        self.assertIn("export function parseInline(text: string): MarkdownInline[] {", parser)
        self.assertIn("export function isSafeHref(href: string): boolean {", parser)
        self.assertNotIn('from "@/', parser, "the parser is pure and stages bare")

    def test_markdown_parser_behaviour_under_node(self):
        node = shutil.which("node")
        self.assertIsNotNone(node, "node (22.6+) is needed to execute markdown-parser.ts")
        with tempfile.TemporaryDirectory() as tmp:
            shutil.copy(MARKDOWN_PARSER, os.path.join(tmp, "markdown-parser.ts"))
            shutil.copy(MARKDOWN_TESTS, os.path.join(tmp, "markdown.test.mts"))
            run = subprocess.run(
                [node, "--experimental-strip-types", "--no-warnings", "--test",
                 os.path.join(tmp, "markdown.test.mts")],
                capture_output=True, text=True, timeout=120, cwd=tmp,
            )
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertRegex(run.stdout, re.compile(r"^# fail 0$", re.M), run.stdout)
        passed = re.search(r"^# pass (\d+)$", run.stdout, re.M)
        self.assertIsNotNone(passed, run.stdout)
        self.assertGreaterEqual(int(passed.group(1)), 8)

    def test_legal_loader_falls_back_to_the_folder(self):
        loader = read(LOADER)
        self.assertIn('import { resolveTenantBaseUrl } from "@/app/services/base/platform-gateway";', loader)
        self.assertIn('import { hasSiteData, readSiteData, siteDataMode } from "@/lib/site-data/read-site-data";', loader)
        self.assertIn("export async function siteLegalDocs(): Promise<SiteLegal | null> {", loader)
        self.assertIn('if (!hasSiteData("legal")) return null;', loader)
        self.assertIn('if (siteDataMode() !== "local") {', loader)
        self.assertIn("backend = await resolveTenantBaseUrl();", loader)
        self.assertIn("if (backend) return null;", loader)
        self.assertIn('return readSiteData("legal") ?? null;', loader)
        self.assertIn("export function legalDocFromSiteData(slug: string, docs: SiteLegal): LegalDoc | null {", loader)
        self.assertIn("return { name: slug, title: page.title, body: page.markdown, disabled: false, markdown: true };", loader)
        # Both seams ask the folder first, and the pages still read only the seams.
        self.assertIn("const local = await siteLegalDocs();\n  if (local) return legalDocFromSiteData(slug, local);", loader)
        self.assertIn("const local = await siteLegalDocs();\n  if (local) {", loader)
        self.assertIn(".sort()", loader)
        # 1.2.0: the bundled slug answers when the backend has nothing for it.
        self.assertIn("export function bundledLegalDoc(slug: string): LegalDoc | null {", loader)
        self.assertIn('    if (!hasSiteData("legal")) return null;\n    const docs = readSiteData("legal");\n'
                      "    return docs ? legalDocFromSiteData(slug, docs) : null;", loader)
        self.assertIn('console.error("[legal] bundled data/legal read failed:", e);', loader)
        self.assertIn("  const doc = await getPublicTerm(slug);\n  if (doc && !doc.disabled) return doc;\n"
                      "  return bundledLegalDoc(slug);", loader)
        self.assertNotIn("if (!doc || doc.disabled) return null;", loader)
        self.assertIn("1.2.0", loader)
        # The pages read the folder through the seams only (the data mode
        # they read for the frame is not the folder).
        for path in (INDEX_PAGE, DOC_PAGE):
            body = code_of(path)
            for word in ("siteLegalDocs", "bundledLegalDoc", "hasSiteData", "readSiteData", "legalDocFromSiteData"):
                self.assertNotIn(word, body, f"{os.path.relpath(path, SDK_ROOT)} reads {word}")
            self.assertIn('import { siteDataMode } from "@/lib/site-data/read-site-data";', read(path))

    def test_legal_loader_behaviour_under_node(self):
        """tests/load-legal-doc.test.mts against a copy of the loader staged
        beside stubs of base's listPublicTerms, this SDK's getPublicTerm,
        the tenant resolver and the site-data reader: the folder outright
        on a local shell or with no backend, the backend winning with an
        enabled document, nothing / disabled / a failure falling back to
        the bundled slug in hybrid and backend modes, no folder still null."""
        node = shutil.which("node")
        self.assertIsNotNone(node, "node (22.6+) is needed to execute load-legal-doc.ts")
        rewrites = {
            'from "@/app/actions/base/legal"': 'from "./base-legal.ts"',
            'from "@/app/actions/corporate/legal"': 'from "./corporate-legal.ts"',
            'from "@/app/services/base/platform-gateway"': 'from "./platform-gateway.ts"',
            'from "@/components/custom/landing/legal-links"': 'from "./legal-links.ts"',
            'from "@/components/custom/legal/legal-doc"': 'from "./legal-doc.ts"',
            'from "@/lib/site-data/kinds"': 'from "./site-data-kinds.ts"',
            'from "@/lib/site-data/read-site-data"': 'from "./read-site-data.ts"',
        }
        stubs = {
            "base-legal.ts": (
                "import type { PublicTerm } from './legal-links.ts';\n"
                "export const index = { asked: 0, rows: [] as PublicTerm[],\n"
                "  reset() { this.asked = 0; this.rows = []; }, answer(rows: PublicTerm[]) { this.rows = rows; } };\n"
                "export async function listPublicTerms(): Promise<PublicTerm[]> { index.asked += 1; return index.rows; }\n"
            ),
            "corporate-legal.ts": (
                "import type { LegalDoc } from './legal-doc.ts';\n"
                "export const backend = { asked: [] as string[], doc: null as LegalDoc | null,\n"
                "  reset() { this.asked = []; this.doc = null; }, answer(doc: LegalDoc | null) { this.doc = doc; } };\n"
                "export async function getPublicTerm(name: string): Promise<LegalDoc | null> { backend.asked.push(name); return backend.doc; }\n"
            ),
            "platform-gateway.ts": (
                "export const gateway = { base: undefined as string | undefined, failure: null as Error | null,\n"
                "  reset() { this.base = undefined; this.failure = null; },\n"
                "  tenant(base: string | undefined) { this.base = base; this.failure = null; },\n"
                "  fail(error: Error) { this.failure = error; } };\n"
                "export async function resolveTenantBaseUrl(): Promise<string | undefined> {\n"
                "  if (gateway.failure) throw gateway.failure; return gateway.base; }\n"
            ),
            "legal-links.ts": "export interface PublicTerm { name: string; title: string; disabled: boolean }\n",
            "legal-doc.ts": "export interface LegalDoc { name: string; title: string; body: string; disabled: boolean; markdown?: boolean }\n",
            "site-data-kinds.ts": (
                "export type SiteDataMode = 'local' | 'backend' | 'hybrid';\n"
                "export interface SiteLegalPage { title: string; markdown: string }\n"
                "export type SiteLegal = Record<string, SiteLegalPage>;\n"
            ),
            "read-site-data.ts": (
                "import type { SiteDataMode, SiteLegal } from './site-data-kinds.ts';\n"
                "type Bundle = { legal?: SiteLegal };\n"
                "export const reader = { mode: 'backend' as SiteDataMode, bundle: {} as Bundle, failure: null as Error | null,\n"
                "  reset() { this.mode = 'backend'; this.bundle = {}; this.failure = null; },\n"
                "  set(mode: SiteDataMode, bundle: Bundle) { this.mode = mode; this.bundle = bundle; this.failure = null; },\n"
                "  throwOnRead(error: Error) { this.failure = error; } };\n"
                "export function siteDataMode(): SiteDataMode { return reader.mode; }\n"
                "export function hasSiteData(kind: 'legal'): boolean { return reader.mode !== 'backend' ? kind in reader.bundle : kind in reader.bundle; }\n"
                "export function readSiteData(kind: 'legal'): SiteLegal | undefined {\n"
                "  if (reader.failure) throw reader.failure; return reader.bundle[kind]; }\n"
            ),
        }
        with tempfile.TemporaryDirectory() as tmp:
            staged = read(LOADER)
            for src, dst in rewrites.items():
                self.assertIn(src, staged, f"load-legal-doc.ts no longer imports {src}")
                staged = staged.replace(src, dst)
            self.assertNotIn('from "@/', staged, "load-legal-doc.ts imports something the stage does not cover")
            with open(os.path.join(tmp, "load-legal-doc.ts"), "w", encoding="utf-8") as f:
                f.write(staged)
            for fname, body in stubs.items():
                with open(os.path.join(tmp, fname), "w", encoding="utf-8") as f:
                    f.write(body)
            shutil.copy(LOADER_TESTS, os.path.join(tmp, "load-legal-doc.test.mts"))
            run = subprocess.run(
                [node, "--experimental-strip-types", "--no-warnings", "--test",
                 os.path.join(tmp, "load-legal-doc.test.mts")],
                capture_output=True, text=True, timeout=120, cwd=tmp,
            )
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertRegex(run.stdout, re.compile(r"^# fail 0$", re.M), run.stdout)
        passed = re.search(r"^# pass (\d+)$", run.stdout, re.M)
        self.assertIsNotNone(passed, run.stdout)
        self.assertGreaterEqual(int(passed.group(1)), 13)

    # -- 1.2.0: the site frame ---------------------------------------------------

    def test_pages_sit_in_the_site_frame_when_registered(self):
        """Ray, 2026-09-11 20:44Z, of /about: "we have no way to get here and
        its so disconnected to the rest of the site". Every page awaits
        base_sdk 1.47.0's resolveSiteFrame beside what it loads, sits in
        base's SiteFrame when the home SDK registered one, and keeps its
        own frame otherwise - the fallback frames are unchanged and still
        installed. No home SDK is imported."""
        pairs = {(e["from"], e["to"]) for e in self.manifest["installs"]}
        self.assertIn(("templates/components/custom/company/company-frame.tsx",
                       "components/custom/company/company-frame.tsx"), pairs)
        self.assertIn(("templates/components/custom/legal/legal-frame.tsx",
                       "components/custom/legal/legal-frame.tsx"), pairs)
        requires = set(self.manifest["requires"])
        for path in BASE_147_REQUIRES:
            self.assertIn(path, requires, path)
        frames = {
            ABOUT_PAGE: ('if (!frame.registered) return <CompanyFrame page="about" terms={terms}>{body}</CompanyFrame>;',
                         '<SiteFrame frame={frame} page="about" session={session} dataMode={dataMode}>'),
            TEAM_PAGE: ('if (!frame.registered) return <CompanyFrame page="team" terms={terms}>{body}</CompanyFrame>;',
                        '<SiteFrame frame={frame} page="team" session={session} dataMode={dataMode}>'),
            INDEX_PAGE: ("if (!frame.registered) return <LegalFrame terms={terms} indexLink={false}>{body}</LegalFrame>;",
                         '<SiteFrame frame={frame} page="legal" session={session} dataMode={dataMode}>'),
            DOC_PAGE: ("if (!frame.registered) return <LegalFrame terms={terms}><LegalDocView doc={doc} /></LegalFrame>;",
                       '<SiteFrame frame={frame} page="legal" session={session} dataMode={dataMode}>'),
        }
        for path, (fallback, framed) in frames.items():
            src = read(path)
            rel = os.path.relpath(path, SDK_ROOT)
            self.assertIn('import { resolveSiteFrame } from "@/components/custom/landing/site-frame";', src, rel)
            self.assertIn('import { SiteFrame } from "@/components/custom/site-frame";', src, rel)
            self.assertIn('import { getPlatformSession } from "@/app/services/base/session";', src, rel)
            self.assertIn("resolveSiteFrame({ plans: [], session, dataMode }),", src, rel)
            self.assertIn(fallback, src, rel)
            self.assertIn(framed, src, rel)
            self.assertLess(src.index(fallback), src.index(framed), f"{rel}: the fallback is decided first")
            body = code_of(path)
            self.assertNotIn("lms", body.lower(), rel)
            self.assertNotIn("agent_sdk", body.lower(), rel)
            self.assertNotIn("frame: true", body, f"{rel} marks nothing; the home SDK does")
        # The document page still 404s before it frames anything.
        doc = read(DOC_PAGE)
        self.assertLess(doc.index("if (!doc) notFound();"), doc.index("if (!frame.registered)"))
        # The fallback frames are what they were: their own header and footer.
        for path in (COMPANY_FRAME, FRAME):
            src = read(path)
            self.assertIn('<Link href="/" className="font-bold tracking-tight">', src)
            self.assertIn("<FooterChromeRow config={config} />", src)
            self.assertNotIn("site-frame", src)
        changelog = read(CHANGELOG)
        self.assertIn("## 1.2.0", changelog)
        self.assertIn("we have no way to get here", changelog)
        self.assertIn("we have no way to get here", self.manifest["_comment"]["about"])

    # -- changelog ------------------------------------------------------------

    def test_changelog_leads_with_the_manifest_version(self):
        changelog = read(CHANGELOG)
        heads = re.findall(r"^## (\d+\.\d+\.\d+)$", changelog, re.M)
        self.assertTrue(heads, "CHANGELOG.md has no version heading")
        self.assertEqual(heads[0], self.manifest["version"])
        for line in changelog.splitlines():
            if line.startswith("#") and line != "# Changelog":
                self.assertRegex(line, r"^## \d+\.\d+\.\d+$", line)




class TestLocalSiteHome(unittest.TestCase):
    """1.4.0 (Ray, 2026-10-31: "corporate can be home sdk"; corporate_sdk is
    the home of every "data": "local" site): the "home" block renders the
    whole page from the shell's data/ folder and names no client."""

    SITE = os.path.join(TEMPLATES, "components", "custom", "site")

    def setUp(self):
        self.manifest = load_manifest()
        self.home = self.manifest["home"]

    def test_home_block_owns_the_root_and_the_site_parts(self):
        pairs = {(e["from"], e["to"]) for e in self.home["installs"]}
        self.assertIn(("templates/app/site-home/page.tsx", "app/page.tsx"), pairs)
        self.assertIn(("templates/components/custom/site", "components/custom/site"), pairs)
        for entry in self.home["installs"]:
            self.assertTrue(os.path.exists(os.path.join(SDK_ROOT, entry["from"])), entry["from"])
        top = {e["to"] for e in self.manifest["installs"]}
        self.assertNotIn("app/page.tsx", top, "the root page is only ever the home block's")
        self.assertEqual(self.home["site_data"]["requires"], ["theme", "site", "sections"])

    def test_home_block_fills_every_landing_registry(self):
        lines = [(i["target"], i["replacement"]) for i in self.home["integrations"]]
        targets = [t for t, _ in lines]
        for reg in ("hero-copy", "hero-form", "header-menu", "site-metadata", "plans-query"):
            self.assertEqual(targets.count(f"components/custom/landing/{reg}.ts"), 1, reg)
        sections = [r for t, r in lines if t.endswith("page-sections.ts")]
        self.assertIn("site-theme-section", sections[0])
        self.assertIn("site-footer-section", sections[-1])
        slots = [r for r in sections if "site-slots" in r]
        self.assertEqual(len(slots), 12)
        for i, line in enumerate(slots):
            self.assertIn(f"m.slot({i})", line)
            self.assertIn(f'site-section-{i + 1:02d}', line)
        with open(os.path.join(self.SITE, "site-slots.tsx"), encoding="utf-8") as f:
            self.assertIn("export const SITE_SLOTS = 12;", f.read())

    def test_section_library_covers_the_data_types(self):
        src = read(os.path.join(self.SITE, "site-sections.tsx"))
        for t in ("intro", "steps", "pricing", "gallery", "facts", "order", "contact"):
            self.assertIn(f'case "{t}":', src)
        self.assertIn("SiteHeroForm", read(os.path.join(self.SITE, "site-hero-form.tsx")))

    def test_entry_modules_are_server_safe(self):
        directive = re.compile(r"""^\s*["']use client["'];?\s*$""", re.M)
        for name in ("site-theme-section.tsx", "site-slots.tsx", "site-sections.tsx", "site-footer-section.tsx",
                     "site-hero-copy.ts", "site-header-menu.ts", "site-metadata.ts", "site-plans-query.ts",
                     "site-source.ts", "site-theme.ts", "site-art.tsx"):
            self.assertIsNone(directive.search(code_of(os.path.join(self.SITE, name))), name)
        for name in ("site-hero-form.tsx", "site-order-form.client.tsx", "site-theme.client.tsx"):
            self.assertRegex(read(os.path.join(self.SITE, name)), directive, name)

    def test_the_client_form_never_imports_the_data_reader(self):
        for name in ("site-hero-form.tsx", "site-order-form.client.tsx", "site-theme.client.tsx"):
            src = read(os.path.join(self.SITE, name))
            self.assertNotIn("site-source", src, name)
            self.assertNotIn("read-site-data", src, name)
            self.assertNotIn("site-data/generated", src, name)


    def test_site_fonts_are_bundled_not_fetched_from_google(self):
        """1.4.2: next/font/local over bundled woff2 files; the build makes no
        request to Google Fonts. Same variables, and the weights and styles
        the next/font/google calls they replace asked for."""
        for root, _, files in os.walk(TEMPLATES):
            for name in files:
                if name.endswith((".ts", ".tsx", ".css")):
                    path = os.path.join(root, name)
                    self.assertNotRegex(read(path), r"""from\s+["']next/font/google["']""", path)
        fonts = read(os.path.join(self.SITE, "site-fonts.ts"))
        self.assertIn('import localFont from "next/font/local";', fonts)
        for name in ("montserrat", "fraunces", "space-grotesk", "playfair-display", "figtree", "inter", "dm-sans"):
            self.assertIn(f'variable: "--cs-font-{name}"', fonts)
        self.assertEqual(fonts.count('display: "swap"'), 7)
        self.assertEqual(fonts.count('adjustFontFallback: "Times New Roman"'), 2)
        paths = re.findall(r'path: "\./(fonts/[^"]+\.woff2)", weight: "([^"]+)", style: "([^"]+)"', fonts)
        self.assertEqual(
            sorted((os.path.basename(p), w, s) for p, w, s in paths),
            [
                ("dm-sans-wght-100-1000.woff2", "100 1000", "normal"),
                ("figtree-wght-400-700.woff2", "400 700", "normal"),
                ("fraunces-wght-100-900-italic.woff2", "100 900", "italic"),
                ("fraunces-wght-100-900.woff2", "100 900", "normal"),
                ("inter-wght-100-900.woff2", "100 900", "normal"),
                ("montserrat-wght-400-900-italic.woff2", "400 900", "italic"),
                ("montserrat-wght-400-900.woff2", "400 900", "normal"),
                ("playfair-display-wght-400-900-italic.woff2", "400 900", "italic"),
                ("playfair-display-wght-400-900.woff2", "400 900", "normal"),
                ("space-grotesk-wght-300-700.woff2", "300 700", "normal"),
            ],
        )
        for rel, _, _ in paths:
            with open(os.path.join(self.SITE, rel), "rb") as f:
                self.assertEqual(f.read(4), b"wOF2", rel)
        licence = read(os.path.join(self.SITE, "fonts", "OFL.txt"))
        self.assertIn("SIL OPEN FONT LICENSE Version 1.1", licence)
        self.assertIn('Reserved Font Name "Playfair Display"', licence)
        for project in ("Montserrat", "Fraunces", "Space Grotesk", "Playfair Display", "Figtree", "Inter", "DM Sans"):
            self.assertRegex(licence, rf"Copyright \d{{4}} The {re.escape(project)}(\.Git)? Project Authors")


class TestSiteCredit(unittest.TestCase):
    """1.4.1: a local-data site's footer ends with base_sdk 1.54.0's site
    credit, `© <year> <site name> · Built with ♥ by ROKCT` (Ray,
    2026-10-31), the name from data/site.json - never the legal entity."""

    FOOTER = os.path.join(TEMPLATES, "components", "custom", "site", "site-footer-section.tsx")
    EXAMPLE_SITE = os.path.join(SDK_ROOT, "docs", "examples", "demo-bakery", "data", "site.json")

    def test_footer_names_the_site_not_the_company(self):
        code = code_of(self.FOOTER)
        self.assertIn("config={{ ...FOOTER_CHROME, siteName: site?.name, links: legalFooterLinks(terms) }}", code)
        self.assertNotIn("copyrightHolder", code)
        self.assertNotIn("LEGAL_COMPANY_NAME", code)
        self.assertNotIn("footer?.legal", code)
        self.assertNotIn("©", code)
        notes = load_manifest()["_comment"]["about"]
        self.assertIn("floor base_sdk >= 1.54.0 (siteName)", notes)
        head = read(os.path.join(SDK_ROOT, "CHANGELOG.md")).split("## 1.4.0")[0]
        self.assertIn("## 1.4.1", head)
        self.assertIn("Built with", head)

    def test_company_and_legal_frames_name_no_holder(self):
        for name in (("company", "company-frame.tsx"), ("legal", "legal-frame.tsx")):
            code = code_of(os.path.join(TEMPLATES, "components", "custom", *name))
            with self.subTest(name=name[1]):
                self.assertIn("<FooterChromeRow config={config} />", code)
                self.assertNotIn("copyrightHolder", code)
                self.assertNotIn("LEGAL_COMPANY_NAME", code)

    def test_credit_line_for_the_example_site(self):
        """Executes base_sdk's site-credit rules for the demo record's name
        (skips when no base_sdk >= 1.54.0 checkout is reachable; set
        ROKCT_BASE_SDK to its nextjs root)."""
        base = os.environ.get("ROKCT_BASE_SDK") or os.path.abspath(
            os.path.join(SDK_ROOT, os.pardir, os.pardir, os.pardir, "core", "base", "nextjs"))
        rules = os.path.join(base, "templates", "components", "custom", "landing", "site-credit.ts")
        node = shutil.which("node")
        if not os.path.isfile(rules) or not node:
            raise unittest.SkipTest("base_sdk >= 1.54.0 site-credit.ts or node not reachable")
        with open(self.EXAMPLE_SITE, encoding="utf-8") as f:
            name = json.load(f)["name"]
        with tempfile.TemporaryDirectory() as tmp:
            shutil.copy(rules, os.path.join(tmp, "site-credit.ts"))
            probe = os.path.join(tmp, "probe.mts")
            with open(probe, "w", encoding="utf-8") as f:
                f.write("import { siteCreditLine } from './site-credit.ts';\n"
                        f"console.log(siteCreditLine({json.dumps(name)}, {{ year: 2026 }}));\n")
            run = subprocess.run([node, "--experimental-strip-types", "--no-warnings", probe],
                                 capture_output=True, text=True, timeout=60, cwd=tmp)
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertEqual(run.stdout.strip(), "\u00a9 2026 Example Bakehouse \u00b7 Built with \u2665 by CORTEX")


class TestSouthRiverRender(unittest.TestCase):
    """1.5.0: the renderer draws the fields base_sdk 1.59.0 adds for the
    South River render Ray approved - a bottle's label roll and monogram,
    the water in the neck and the running drops, a tier's fine line, art
    and slider, the header's image-only brand and the footer logo."""

    SITE = os.path.join(TEMPLATES, "components", "custom", "site")

    def test_floor(self):
        self.assertIn("floor base_sdk >= 1.59.0", load_manifest()["_comment"]["about"])
        head = read(CHANGELOG).split("## 1.4.2")[0]
        self.assertIn("## 1.5.0", head)

    def test_slider_is_the_only_new_client_module(self):
        code = read(os.path.join(self.SITE, "site-pricing-slider.client.tsx"))
        self.assertIn('"use client";', code)
        self.assertNotIn("use client", read(os.path.join(self.SITE, "site-price.ts")))
        sections = code_of(os.path.join(self.SITE, "site-sections.tsx"))
        for needle in ("tier.slider", "tier.fine", "tier.art", "SitePricingSlider"):
            self.assertIn(needle, sections)

    def test_bottle_rolls_and_runs(self):
        art = code_of(os.path.join(self.SITE, "site-art.tsx"))
        for needle in ("labels={art.labels}", "rollCss(", "cs-roll-next", "cs-run-trail", "WATER_LEVEL", "label.mark"):
            self.assertIn(needle, art)
        css = read(os.path.join(self.SITE, "site.css"))
        reduced = css.split("@media (prefers-reduced-motion: reduce)")[1].split("/* ---")[0]
        for needle in (".cs-roll-face", ".cs-roll-next", ".cs-run", ".cs-run-trail"):
            self.assertIn(needle, reduced)

    def test_header_and_footer_logo(self):
        self.assertIn("wordmark === false", code_of(os.path.join(self.SITE, "site-header-menu.ts")))
        footer = code_of(os.path.join(self.SITE, "site-footer-section.tsx"))
        self.assertIn("site?.footer?.logo", footer)
        self.assertIn("cs-footer-logo", read(os.path.join(self.SITE, "site.css")))

    def test_price_words(self):
        """Executes site-price.ts under node with type stripping."""
        node = shutil.which("node")
        if not node:
            raise unittest.SkipTest("node not reachable")
        with tempfile.TemporaryDirectory() as tmp:
            shutil.copy(os.path.join(self.SITE, "site-price.ts"), os.path.join(tmp, "site-price.ts"))
            probe = os.path.join(tmp, "probe.mts")
            with open(probe, "w", encoding="utf-8") as f:
                f.write("import { fillPriceWords, formatMoney } from './site-price.ts';\n"
                        "const w = { n: 10, price: 'R150', perCase: 24 };\n"
                        "console.log(fillPriceWords('{n} cases · {units} bottles|{n} × {price} · {each} a bottle|{total}', w));\n"
                        "console.log(fillPriceWords('{each}', { price: 'R180', perCase: 24 }), formatMoney(9000, 'R'), fillPriceWords('{each}', { price: 'Ask' }));\n")
            run = subprocess.run([node, "--experimental-strip-types", "--no-warnings", probe],
                                 capture_output=True, text=True, timeout=60, cwd=tmp)
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertEqual(run.stdout.splitlines(), [
            "10 cases · 240 bottles|10 × R150 · R6.25 a bottle|R1,500",
            "R7.50 R9,000 {each}",
        ])


class TestLiveWater(unittest.TestCase):
    """1.6.0: the bottle is drawn as clear PET and its water is alive - the
    surface laps and stays level, caustics shimmer, bubbles rise - with a
    still frame under reduced motion and nothing fetched."""

    SITE = os.path.join(TEMPLATES, "components", "custom", "site")

    def test_version(self):
        head = read(CHANGELOG).split("## 1.5.0")[0]
        self.assertIn("## 1.6.0", head)
        self.assertIn("Since 1.6.0", load_manifest()["_comment"]["about"])

    def test_bottle_parts(self):
        art = code_of(os.path.join(self.SITE, "site-art.tsx"))
        for needle in ("wavePath(", "BUBBLES", "CAUSTICS", "cs-water-level", "cs-slosh", "cs-wave",
                       "cs-caustic", "cs-bubble", "cs-lens", "--cs-rise", "--cs-at", "knurls", "-refract", "-spec"):
            self.assertIn(needle, art)
        # Still server safe: no hooks, no browser APIs, no client directive.
        for banned in ("use client", "useEffect", "useState", "requestAnimationFrame", "<canvas", "<video"):
            self.assertNotIn(banned, art)

    def test_motion_and_reduced_motion(self):
        css = read(os.path.join(self.SITE, "site.css"))
        for frames in ("@keyframes cs-slosh", "@keyframes cs-wave", "@keyframes cs-caustic", "@keyframes cs-bubble"):
            self.assertIn(frames, css)
        self.assertIn("--cs-level: 5.5deg", css)
        reduced = css.split("@media (prefers-reduced-motion: reduce)")[1].split("/* ---")[0]
        for needle in (".cs-slosh", ".cs-wave", ".cs-caustic", ".cs-lens", ".cs-pool", ".cs-bubble", "var(--cs-at)"):
            self.assertIn(needle, reduced)


class TestSizesHero(unittest.TestCase):
    """1.7.0: the poster hero loops between the private-label scene and the
    three sizes (the render Ray approved), server-rendered first, paused off
    screen and when hidden, still under reduced motion; per-size bottles; and
    every price word comes from data/pricing.json."""

    SITE = os.path.join(TEMPLATES, "components", "custom", "site")

    def test_version(self):
        head = read(CHANGELOG).split("## 1.6.0")[0]
        self.assertIn("## 1.7.0", head)
        self.assertIn("Since 1.7.0", load_manifest()["_comment"]["about"])

    def test_pure_modules_are_server_safe(self):
        for name in ("site-sizes-art.ts", "site-hero-loop.ts", "site-sizes.ts", "site-price.ts"):
            code = code_of(os.path.join(self.SITE, name))
            for banned in ("use client", "useEffect", "useState", "requestAnimationFrame", "window.", "document."):
                self.assertNotIn(banned, code, f"{name}: {banned}")

    def test_loop_client(self):
        form = code_of(os.path.join(self.SITE, "site-hero-form.tsx"))
        for needle in ("prefers-reduced-motion: reduce", "IntersectionObserver", "visibilitychange",
                       "cancelAnimationFrame", "loopFrame(SCENE_PRIVATE_LABEL", "ROLL_STEP", "inert"):
            self.assertIn(needle, form)
        self.assertIn(".cs-hero.loop.paused *", read(os.path.join(self.SITE, "site.css")))

    def test_sizes_art(self):
        art = code_of(os.path.join(self.SITE, "site-sizes-art.ts"))
        for needle in ("5000:", "1500:", "500:", "jug: true", "handle", "esc(opts.sizeText)", "cs-bubble", "cs-water-level"):
            self.assertIn(needle, art)
        self.assertNotIn("1.25 L", art)
        self.assertNotIn("litre", art)

    def _node(self, src, names):
        node = shutil.which("node")
        if not node:
            raise unittest.SkipTest("node not reachable")
        with tempfile.TemporaryDirectory() as tmp:
            for name in names:
                shutil.copy(os.path.join(self.SITE, name), os.path.join(tmp, name))
            probe = os.path.join(tmp, "probe.mts")
            with open(probe, "w", encoding="utf-8") as f:
                f.write(src)
            run = subprocess.run([node, "--experimental-strip-types", "--no-warnings", probe],
                                 capture_output=True, text=True, timeout=60, cwd=tmp)
        self.assertEqual(run.returncode, 0, run.stderr)
        return run.stdout.splitlines()

    def test_choreography(self):
        """The loop: label scene, move, sizes, move back; the sizes keep their gaps."""
        out = self._node(
            "import { loopFrame, loopSceneAt } from './site-hero-loop.ts';\n"
            "import { sizeBottleSvg, sizeMlOf } from './site-sizes-art.ts';\n"
            "const U = 0.6, geo: any = { pl: { w: 132, fh: 360 } };\n"
            "const half: any = {};\n"
            "for (const [k, ml, hw] of [['5l', 5000, 206], ['15', 1500, 112], ['05', 500, 82]] as const) {\n"
            "  const b = sizeBottleSvg('t' + k, { ml, sizeText: '<x>' });\n"
            "  geo[k] = { w: b.W * U, fh: (b.footY - b.top) * U }; half[k] = hw * U;\n"
            "  if (b.svg.includes('<x>')) throw new Error('unescaped');\n"
            "}\n"
            "const a = loopFrame(0, geo).bottles, edge = (k: string) => a[k].left + geo[k].w / 2;\n"
            "console.log(Math.round(edge('15') - half['15'] - (edge('5l') + half['5l'])), Math.round(edge('05') - half['05'] - (edge('15') + half['15'])));\n"
            "console.log(edge('5l') - half['5l'] >= 0, edge('05') + half['05'] <= 560);\n"
            "console.log([0, 5, 10, 13, 15, 18, 22].map((u) => loopSceneAt(u, 8).toFixed(1)).join(' '));\n"
            "const b = loopFrame(8, geo);\n"
            "console.log(b.bottles.pl.opacity, b.bottles['5l'].opacity, b.panelB.opacity, b.panelA.opacity, b.tags.tpl.opacity);\n"
            "console.log(['500 ml', '1.5 L', '5 L', '1,5 litres'].map(sizeMlOf).join(' '));\n",
            ["site-hero-loop.ts", "site-sizes-art.ts"])
        self.assertEqual(out[0], "18 16")
        self.assertEqual(out[1], "true true")
        self.assertEqual(out[2], "8.0 8.0 3.2 0.0 2.2 8.0 8.0")
        self.assertEqual(out[3], "1 0 1 0 1")
        self.assertEqual(out[4], "500 1500 5000 1500")

    def test_site_words(self):
        out = self._node(
            "import { fillSiteWordsDeep, sitePriceValues } from './site-price.ts';\n"
            "const v = sitePriceValues({ perCase: 24, tiers: [{ price: 'R180', minQty: 1 }, { price: 'R150', minQty: 10, best: true }] });\n"
            "console.log(JSON.stringify(fillSiteWordsDeep({ a: ['{bestPrice} a case of {perCase}, from {bestMin}', '{basePrice}'], n: 3, k: '{each}' }, v)));\n",
            ["site-price.ts"])
        self.assertEqual(out[0], '{"a":["R150 a case of 24, from 10","R180"],"n":3,"k":"{each}"}')
        source = code_of(os.path.join(self.SITE, "site-source.ts"))
        self.assertIn("fillSiteWordsDeep(data, sitePriceValues(pricing))", source)

    def test_no_hard_coded_price(self):
        """Prices, case sizes and minimum orders live in a site's data/pricing.json, never in a template."""
        money = re.compile(r"\bR\s?\d{2,}|\b\d+\s*cases\b|case of \d+|\bper case\b", re.I)
        for path in template_files():
            if not path.endswith((".ts", ".tsx", ".css")):
                continue
            for n, line in enumerate(code_of(path).splitlines(), 1):
                self.assertIsNone(money.search(line), f"{path}:{n}: {line.strip()}")


class TestOwnSizesFit(unittest.TestCase):
    """1.7.1: the own block's sizes row is never clipped by its card."""

    def test_version(self):
        self.assertIn("## 1.7.1", read(CHANGELOG).split("## 1.7.0")[0])
        self.assertIn("Since 1.7.1", load_manifest()["_comment"]["about"])

    def test_row_fits_its_card(self):
        css = read(os.path.join(TEMPLATES, "components", "custom", "site", "site.css"))
        own = css.split(".cs-own figure.cs-own-sizes {")[1].split("}")[0]
        self.assertIn("margin-bottom: 0;", own)
        self.assertIn("min-width: 0;", css.split(".cs-own > * {")[1].split("}")[0])
        size = css.split(".cs-own-size {")[1].split("}")[0]
        self.assertIn("flex: 0 1 auto;", size)
        self.assertIn("max-width: 100%;", css.split(".cs-own-bottle {")[1].split("}")[0])



class TestHeroBottleAsks(unittest.TestCase):
    """1.7.2: see-through hero bottles on a site's say-so, and no stray line
    across the top of the 5 L jug's handle."""

    SITE = os.path.join(TEMPLATES, "components", "custom", "site")

    def test_version(self):
        self.assertGreaterEqual(tuple(int(n) for n in load_manifest()["version"].split(".")), (1, 7, 2))
        self.assertIn("## 1.7.2", read(CHANGELOG).split("## 1.7.1")[0])
        self.assertIn("Since 1.7.2", load_manifest()["_comment"]["about"])

    def test_bottle_opacity_is_a_site_variable(self):
        css = read(os.path.join(self.SITE, "site.css"))
        rule = css.split(".cs-loop-bottle > * {")[1].split("}")[0]
        self.assertIn("opacity: var(--cs-hero-bottle-opacity, 1);", rule)
        for sel in (".cs-hero-stage .back > *,", ".cs-hero-stage .main > *,"):
            self.assertIn(sel, css)

    def test_handle_has_no_top_highlight(self):
        art = code_of(os.path.join(self.SITE, "site-sizes-art.ts"))
        handle = art.split("const handle=")[1].split("const runs=")[0]
        self.assertNotIn("${ht-3}", handle)
        self.assertNotIn("${ht-6}", handle)


class TestSticksBlock(unittest.TestCase):
    """1.8.3: usesticks.com takes the legal pages and nothing else."""

    def setUp(self):
        self.block = load_manifest()["app_type"]["sticks"]

    def test_only_the_legal_pages(self):
        self.assertIs(self.block["common"], False)
        self.assertEqual([i["to"] for i in self.block["installs"] if i["to"].startswith("app/") and "/actions/" not in i["to"]], ["app/legal"])

    def test_every_file_is_there(self):
        for item in self.block["installs"]:
            self.assertTrue(os.path.exists(os.path.join(SDK_ROOT, item["from"])), item["from"])

    def test_the_frame_is_the_sites_own(self):
        frame = "components/custom/legal/legal-frame.tsx"
        self.assertNotIn(frame, [i["to"] for i in self.block["installs"]])
        self.assertIn(frame, self.block["requires"])


if __name__ == "__main__":
    unittest.main()
