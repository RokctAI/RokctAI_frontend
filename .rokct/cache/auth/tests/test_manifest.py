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

"""Contract tests for auth/nextjs's manifest, its registries and the
tenant-host switch (auth_sdk 1.7.0), in base/nextjs's style.

Run from the repository root:

    python3 -m unittest discover -s auth/nextjs/tests -v

Stdlib only. The behaviour tests are node's own (tests/*.test.mts), run
here against staged copies of the pure modules under
`node --experimental-strip-types --test` (node 22.6+).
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
TEMPLATES = os.path.join(SDK_ROOT, "templates")
AUTH_GROUP = os.path.join(TEMPLATES, "app", "(auth)")

MARKER_RE = re.compile(r"^\s*// @rokct-sdk-([a-z0-9-]+?)-(start|end)\s*$", re.M)

# The one-marker registries this SDK carries: file -> marker name.
REGISTRIES = {
    os.path.join(AUTH_GROUP, "tenant-link.ts"): "tenant-link",
    os.path.join(TEMPLATES, "components", "custom", "auth", "register-registry.ts"): "register",
    os.path.join(AUTH_GROUP, "register-provision.ts"): "register-provision",
}

# The pure modules the node suites run against, staged into one directory.
STAGED = {
    "tenant-host.ts": os.path.join(AUTH_GROUP, "tenant-host.ts"),
    "register-registry.ts": os.path.join(TEMPLATES, "components", "custom", "auth", "register-registry.ts"),
    "register-provision.ts": os.path.join(AUTH_GROUP, "register-provision.ts"),
    "register-link.ts": os.path.join(AUTH_GROUP, "register-link.ts"),
    "tenant-link.ts": os.path.join(AUTH_GROUP, "tenant-link.ts"),
    "brand-heading.ts": os.path.join(AUTH_GROUP, "login", "brand-heading.ts"),
    "return-to.ts": os.path.join(AUTH_GROUP, "return-to.ts"),
    "signup-source.ts": os.path.join(AUTH_GROUP, "signup-source.ts"),
    "two-factor.ts": os.path.join(AUTH_GROUP, "two-factor.ts"),
}
NODE_SUITES = [
    "tenant-host.test.mts",
    "register-registry.test.mts",
    "register-link.test.mts",
    "login-heading.test.mts",
    "return-to.test.mts",
    "signup-source.test.mts",
    "two-factor.test.mts",
]

# Words no fixture, copy or comment of this SDK's new files may carry.
FORBIDDEN_WORDS = re.compile(r"\b(lorem|sample|demo)\b", re.I)
NEW_FILES = [
    os.path.join(AUTH_GROUP, "tenant-host.ts"),
    os.path.join(AUTH_GROUP, "register-provision.ts"),
    os.path.join(AUTH_GROUP, "register-provision-default.ts"),
    os.path.join(AUTH_GROUP, "register-link.ts"),
    os.path.join(AUTH_GROUP, "return-to.ts"),
    os.path.join(AUTH_GROUP, "signup-source.ts"),
    os.path.join(AUTH_GROUP, "register", "page.tsx"),
    os.path.join(AUTH_GROUP, "register", "register-view.tsx"),
    os.path.join(AUTH_GROUP, "login", "page.tsx"),
    os.path.join(TEMPLATES, "components", "custom", "auth", "register-registry.ts"),
    os.path.join(TEMPLATES, "components", "custom", "auth", "header-auth-buttons.tsx"),
    os.path.join(TEMPLATES, "components", "custom", "auth-form.tsx"),
    os.path.join(TEMPLATES, "middleware.ts"),
    os.path.join(AUTH_GROUP, "two-factor.ts"),
    os.path.join(TEMPLATES, "components", "custom", "two-factor-step.tsx"),
    os.path.join(SDK_ROOT, "README.md"),
]


def load_manifest():
    with open(MANIFEST, encoding="utf-8") as f:
        return json.load(f)


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


class TestManifest(unittest.TestCase):
    def setUp(self):
        self.manifest = load_manifest()

    def test_identity_and_version(self):
        self.assertEqual(self.manifest["name"], "auth_sdk")
        self.assertRegex(self.manifest["version"], r"^\d+\.\d+\.\d+$")

    def test_every_install_source_exists(self):
        for entry in self.manifest["installs"]:
            src = os.path.join(SDK_ROOT, entry["from"])
            self.assertTrue(os.path.exists(src), f"missing install source {entry['from']}")

    def test_install_targets_are_unique(self):
        targets = [e["to"] for e in self.manifest["installs"]]
        self.assertEqual(len(targets), len(set(targets)), "duplicate install target")

    def test_requires_are_not_installed(self):
        targets = {e["to"] for e in self.manifest["installs"]}
        for req in self.manifest["requires"]:
            self.assertNotIn(req, targets, f"{req} is both required and installed")

    def test_register_registry_is_installed(self):
        by_from = {e["from"]: e["to"] for e in self.manifest["installs"]}
        self.assertEqual(
            by_from.get("templates/components/custom/auth/register-registry.ts"),
            "components/custom/auth/register-registry.ts",
        )
        # The provisioner registry and the switch travel with the route group.
        self.assertEqual(by_from.get("templates/app/(auth)"), "app/(auth)")
        for fname in ("register-provision.ts", "register-provision-default.ts", "tenant-host.ts"):
            self.assertTrue(os.path.exists(os.path.join(AUTH_GROUP, fname)), fname)

    def test_base_kernel_modules_are_declared_prerequisites(self):
        for req in (
            "app/services/base/platform-gateway.ts",
            "app/services/base/tenant-hosts.ts",
            "app/services/base/tenant-host-control.ts",
        ):
            self.assertIn(req, self.manifest["requires"])
        self.assertIn("base_sdk >= 1.20.0", self.manifest["_comment"])

    def test_changelog_leads_with_the_manifest_version(self):
        changelog = read(os.path.join(SDK_ROOT, "CHANGELOG.md"))
        heads = re.findall(r"^## (\d+\.\d+\.\d+)$", changelog, re.M)
        self.assertTrue(heads, "CHANGELOG.md has no version heading")
        self.assertEqual(heads[0], self.manifest["version"])

    def test_readme_documents_both_register_markers(self):
        readme = read(os.path.join(SDK_ROOT, "README.md"))
        self.assertIn("// @rokct-sdk-register-start", readme)
        self.assertIn("// @rokct-sdk-register-provision-start", readme)
        self.assertIn("x-rokct-tenant-site", readme)
        self.assertIn("api.user.register_user", readme)

    def test_new_files_carry_no_placeholder_words(self):
        for path in NEW_FILES:
            with self.subTest(file=os.path.relpath(path, SDK_ROOT)):
                self.assertIsNone(FORBIDDEN_WORDS.search(read(path)))


class TestRegistryMarkers(unittest.TestCase):
    def test_each_registry_has_exactly_one_marker_pair(self):
        for path, name in REGISTRIES.items():
            with self.subTest(registry=os.path.relpath(path, SDK_ROOT)):
                found = MARKER_RE.findall(read(path))
                self.assertEqual(found, [(name, "start"), (name, "end")])

    def test_markers_sit_inside_the_array_literals(self):
        for path, name in REGISTRIES.items():
            src = read(path)
            start = src.index(f"// @rokct-sdk-{name}-start")
            end = src.index(f"// @rokct-sdk-{name}-end")
            opened = src.rindex("] = [", 0, start)
            closed = src.index("];", end)
            self.assertLess(opened, start)
            self.assertLess(start, end)
            self.assertLess(end, closed)

    def test_register_config_registry_is_client_safe(self):
        # Data and thunks only: a client component imports it.
        src = read(os.path.join(TEMPLATES, "components", "custom", "auth", "register-registry.ts"))
        imports = re.findall(r"^import (type )?.* from \"([^\"]+)\";$", src, re.M)
        self.assertEqual(imports, [("type ", "react")])
        self.assertIn("export const DEFAULT_REGISTER_CONFIG", src)
        for name in ("enabled?: boolean;", "copy?: RegisterCopy;", "fields?: RegisterField[];", "steps?: RegisterStep[];"):
            self.assertIn(name, src)
        self.assertIn("fromQuery?: string;", src)
        self.assertIn("loadOptions?: () => Promise<RegisterFieldOption[]>;", src)
        self.assertIn("skippable?: boolean;", src)

    def test_register_provisioner_contract(self):
        src = read(os.path.join(AUTH_GROUP, "register-provision.ts"))
        self.assertIn("provision(submission: RegisterSubmission): Promise<RegisterOutcome>;", src)
        self.assertIn('import("./register-provision-default")', src)
        default = read(os.path.join(AUTH_GROUP, "register-provision-default.ts"))
        self.assertIn('export const REGISTER_USER_CMD = "api.user.register_user";', default)
        self.assertIn("requireAuth: false", default)
        # Never the control site.
        self.assertIn("sameSite(baseUrl, control)", default)
        self.assertNotIn("control:", default)


class TestRegisterMovedOut(unittest.TestCase):
    """What auth_sdk 1.7.0 no longer carries inline."""

    def test_actions_carry_no_product_provisioning(self):
        src = read(os.path.join(AUTH_GROUP, "actions.ts"))
        for gone in (
            "control:provision_service_subscription",
            "control:provision_new_tenant",
            "get_pricing_metadata",
            "getSubscriptionPlans",
            "export async function getIndustries",
            "adminCredentials",
            "voucher_code",
            "is_service_plan",
        ):
            self.assertNotIn(gone, src, f"actions.ts still carries {gone}")
        self.assertIn("loadRegisterProvisioner()", src)
        self.assertIn("(await headers()).get(TENANT_SITE_HEADER)", src)

    def test_auth_form_carries_the_account_fields_only(self):
        src = read(os.path.join(TEMPLATES, "components", "custom", "auth-form.tsx"))
        for gone in ('name="plan"', 'name="industry"', 'name="company_name"', 'name="country"',
                     'name="voucher_code"', 'name="domain"', "is_service_plan", "VOUCHER_OFFSET_Y"):
            self.assertNotIn(gone, src, f"auth-form.tsx still carries {gone}")
        for kept in ('name="first_name"', 'name="last_name"', 'name="email"', 'name="password"'):
            self.assertIn(kept, src)
        self.assertIn("extraFields.filter(", src)
        self.assertIn("shown.map((field) => (", src)

    def test_register_page_redirects_when_not_offered(self):
        page = read(os.path.join(AUTH_GROUP, "register", "page.tsx"))
        self.assertIn("const config = await loadRegisterConfig();", page)
        self.assertIn("if (!config.enabled) redirect(TENANT_LOGIN_PATH);", page)
        self.assertIn('from "@/app/(auth)/tenant-host"', page)
        view = read(os.path.join(AUTH_GROUP, "register", "register-view.tsx"))
        self.assertIn("function StepRunner(", view)
        self.assertIn("{copy.cta}", view)


class TestRegisterLocalLinkKept(unittest.TestCase):
    """What auth_sdk 1.7.0 still carries: the local user row (Ray,
    2026-09-08 - the local store is the multi-tenancy feature; slimming it
    is a per-shell switch, never a deletion)."""

    def test_payment_handoff_renders_where_the_payment_state_lives(self):
        """1.14.0: the checkout handoff uses `payment`, which only RegisterViewInner declares (from its action
        state); rendered in any other component it is an undefined name."""
        src = read(os.path.join(TEMPLATES, "app", "(auth)", "register", "register-view.tsx"))
        uses = [m.start() for m in re.finditer(r"<PaymentHandoff payment=\{payment\}", src)]
        self.assertEqual(len(uses), 1)
        owner = list(re.finditer(r"^function (\w+)", src[: uses[0]], re.M))[-1].group(1)
        self.assertEqual(owner, "RegisterViewInner")
        declared = src.index("const payment = state?.status === \"payment\"")
        self.assertLess(src.rfind("function RegisterViewInner"), declared)
        self.assertLess(declared, uses[0])

    def test_register_links_the_account_locally_after_any_provisioner(self):
        src = read(os.path.join(AUTH_GROUP, "actions.ts"))
        self.assertIn('import { linkRegisteredAccount } from "./register-link";', src)
        self.assertIn('import { loadTenantLink } from "./tenant-link";', src)
        # Invoked in auth's own flow: after the provisioner's success is
        # known, before the auto-login, with the shell's tenant link.
        write = src.index("await linkRegisteredAccount(")
        self.assertLess(src.index('if (outcome.status !== "success")'), write)
        self.assertLess(write, src.index('await signIn("credentials", {', write))
        self.assertIn("loadTenantLink,\n    );", src[write:])
        # The provisioner contract and the default provisioner know nothing
        # of a local store.
        for fname in ("register-provision.ts", "register-provision-default.ts"):
            for gone in ("tenant-link", "linkRegistration", "@/db"):
                self.assertNotIn(gone, read(os.path.join(AUTH_GROUP, fname)), f"{fname} carries {gone}")
        # The default link still creates the row that a login only updates.
        db = read(os.path.join(AUTH_GROUP, "tenant-link-database.ts"))
        self.assertIn("db.insert(user).values({", db)
        self.assertIn("siteName: registration.siteName,", db)
        self.assertIn('database: () => import("./tenant-link-database"),', read(os.path.join(AUTH_GROUP, "tenant-link.ts")))


class TestTenantHostSwitch(unittest.TestCase):
    def test_middleware_contract(self):
        src = read(os.path.join(TEMPLATES, "middleware.ts"))
        self.assertIn("resolveTenantSiteForRequest(request.headers)", src)
        self.assertIn("headers.set(TENANT_SITE_HEADER, site);", src)
        # Nothing resolved: today's behaviour, verbatim.
        self.assertLess(src.index("if (!site) {"), src.index("return withAuth(request, event);"))
        # The gate runs first on a tenant host; only its pass-through is reshaped.
        self.assertIn("if (!gated || !isPassThrough(gated)) return gated;", src)
        self.assertIn("NextResponse.rewrite(url, { request: { headers } })", src)
        self.assertIn("NextResponse.redirect(new URL(decision.to, request.nextUrl))", src)
        self.assertIn("NextResponse.next({ request: { headers } })", src)
        self.assertIn("gated.headers.getSetCookie()", src)
        # The matcher is unchanged from 1.6.0 (and / is in it).
        matcher = src[src.index("matcher: ["):]
        for path in ('"/"', '"/:id"', '"/api/:path*"', '"/login"', '"/register"', '"/handson/:path*"'):
            self.assertIn(path, matcher)

    def test_login_route_switches_on_the_site(self):
        page = read(os.path.join(AUTH_GROUP, "login", "page.tsx"))
        self.assertIn("(await headers()).get(TENANT_SITE_HEADER)", page)
        self.assertIn("params.site_name", page)
        self.assertLess(page.index("if (tenantSite) return <PaaSLogin tenantSite={tenantSite} />;"),
                        page.index("return <LoginView next={safeReturnPath(params[RETURN_TO_PARAM])} />;"))
        view = read(os.path.join(AUTH_GROUP, "login", "login-view.tsx"))
        self.assertIn('"use client";', view)
        self.assertIn("export function LoginView({ next = null }: { next?: string | null } = {}) {", view)
        paas = read(os.path.join(TEMPLATES, "components", "custom", "paas-login.tsx"))
        self.assertIn('searchParams.get("site_name") || tenantSite || null', paas)
        self.assertIn('formData.append("site_name", siteName);', paas)
        # The portal login signs in against the named site and nowhere else.
        auth = read(os.path.join(AUTH_GROUP, "auth.ts"))
        self.assertIn("`https://${siteName}`", auth)

    def test_the_session_carries_the_business_sdk_list(self):
        """auth_sdk 1.19.0 (Ray, 2026-12-19: "So in one site you will also hide
        buttons in nextjs?"): a tenant sign-in reads Pulsar api.system.my_sdks
        and keeps it on the session for base_sdk's menus; no answer leaves it
        unset."""
        auth = read(os.path.join(AUTH_GROUP, "auth.ts"))
        self.assertIn('platformCall<any>("api.system.my_sdks", undefined, {', auth)
        self.assertIn("sdks = await fetchSdks(baseUrl, `token ${apiKey}:${apiSecret}`);", auth)
        self.assertIn("token.sdks = (user as any).sdks;", auth)
        self.assertIn("(session.user as any).sdks = token.sdks;", auth)
        self.assertIn("if (sdks !== undefined) token.sdks = sdks;", auth)

    def test_portal_login_footer_is_the_site_credit(self):
        """auth_sdk 1.10.2 (Ray, 2026-10-31: "all site will be copyright
        sitename then built with love (as heart) by ROKCT"): the portal
        login's footer draws base_sdk 1.54.0's SiteCredit for the site's
        own name, never a fixed year or "All rights reserved"."""
        paas = read(os.path.join(TEMPLATES, "components", "custom", "paas-login.tsx"))
        self.assertIn('import { SiteCredit } from "@/components/custom/site-credit";', paas)
        footer = paas.split("<footer", 1)[1].split("</footer>", 1)[0]
        self.assertIn('<SiteCredit siteName={PLATFORM_NAME} className="text-xs text-gray-500" />', footer)
        code = re.sub(r"\{/\*.*?\*/\}", "", footer, flags=re.S)
        for gone in ("© 2025", "All rights reserved", "LEGAL_COMPANY_NAME"):
            self.assertNotIn(gone, code, gone)
        with open(os.path.join(SDK_ROOT, "manifest.json"), encoding="utf-8") as f:
            manifest = json.load(f)
        self.assertIn("components/custom/site-credit.tsx", manifest["requires"])
        self.assertGreaterEqual(tuple(int(n) for n in manifest["version"].split(".")), (1, 10, 2))

    def test_header_auth_pair_is_injected_into_base_slot(self):
        """auth_sdk 1.11.0 (Ray, 2026-11-01: "we just moving login and
        signup buttons to injection"): the pair base_sdk's header drew
        until 1.60.0 is installed here and registered at base's header-auth
        slot; it draws base's exact classes by default, the header's own
        when given, and nothing on a local shell."""
        by_from = {e["from"]: e["to"] for e in self.manifest_data()["installs"]}
        self.assertEqual(
            by_from.get("templates/components/custom/auth/header-auth-buttons.tsx"),
            "components/custom/auth/header-auth-buttons.tsx",
        )
        line = [i for i in self.manifest_data()["integrations"]
                if i["target"] == "components/custom/landing/header-auth.ts"]
        self.assertEqual(len(line), 1)
        self.assertEqual(line[0]["placeholder"], "// @rokct-sdk-header-auth-start")
        self.assertEqual(
            line[0]["replacement"],
            '  { id: "auth-header-auth", load: () => import("@/components/custom/auth/header-auth-buttons") },',
        )
        for req in ("components/custom/landing/header-auth.ts", "components/custom/landing/header-menu.ts"):
            self.assertIn(req, self.manifest_data()["requires"])
        src = read(os.path.join(TEMPLATES, "components", "custom", "auth", "header-auth-buttons.tsx"))
        self.assertTrue(src.lstrip().startswith("/*"))
        self.assertIn('"use client";', src)
        self.assertIn("export default function HeaderAuthButtons({", src)
        self.assertIn('import type { HeaderAuthProps } from "@/components/custom/landing/header-auth";', src)
        self.assertIn("if (!showsHeaderAuth(dataMode)) return null;", src)
        # base_sdk 1.59.0 header.tsx's AUTH_LINK, AUTH_PILL and STACKED_BUTTON, verbatim.
        for cls in (
            '"text-[13px] font-medium text-foreground/70 transition-colors hover:text-foreground"',
            '"rounded-full bg-black px-4 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-black"',
            '"block w-full rounded-2xl py-4 text-center text-lg font-bold transition-colors"',
            "`${STACKED_BUTTON} bg-foreground/5 text-foreground`",
            "`${STACKED_BUTTON} bg-black text-white dark:bg-white dark:text-black`",
        ):
            self.assertIn(cls, src)
        self.assertEqual(src.count('{t("auth.login")}'), 2)
        self.assertEqual(src.count('{t("auth.signup")}'), 2)
        self.assertIn("onClick={openLoginPopup}", src)
        self.assertIn("onClick={openSignupPopup}", src)
        self.assertEqual(src.count("onNavigate?.();"), 2)
        self.assertIn('const loginClass = classes?.login ?? defaults.login;', src)
        self.assertIn('const signupClass = classes?.signup ?? defaults.signup;', src)
        self.assertIn("// @rokct-sdk-header-auth-start", read(os.path.join(SDK_ROOT, "README.md")))

    def manifest_data(self):
        with open(os.path.join(SDK_ROOT, "manifest.json"), encoding="utf-8") as f:
            return json.load(f)

    def test_login_heading_folds_a_dotted_platform_name(self):
        """auth_sdk 1.7.3: the heading prints the brand, not the address.

        Ray, 2026-09-11: "login register page, no s, full supacharge without
        .school". The rule itself is pinned by tests/login-heading.test.mts;
        this pins the CALL SITE, so the heading cannot quietly go back to
        printing a dotted PLATFORM_NAME verbatim.
        """
        view = read(os.path.join(AUTH_GROUP, "login", "login-view.tsx"))
        self.assertIn(
            'import { brandHeadingLabel } from "@/app/(auth)/login/brand-heading";',
            view,
        )
        self.assertIn("Welcome to {brandHeadingLabel(PLATFORM_NAME)}", view)
        self.assertNotIn("Welcome to {PLATFORM_NAME}", view)
        # The rule is base_sdk's; the copy has to say so and stay pure
        # (tests stage it flat, so it may import nothing).
        helper = read(os.path.join(AUTH_GROUP, "login", "brand-heading.ts"))
        self.assertIn("brandStemLabel", helper)
        self.assertIn("components/custom/landing/header-menu.ts", helper)
        self.assertNotIn("\nimport ", helper)
        # The register page's heading is the registry's copy, not a platform
        # name, so it needs none of this.
        registry = read(os.path.join(TEMPLATES, "components", "custom", "auth", "register-registry.ts"))
        self.assertIn('title: "Create account"', registry)
        self.assertNotIn("PLATFORM_NAME", read(os.path.join(AUTH_GROUP, "register", "register-view.tsx")))

    def test_switch_behaviour_under_node(self):
        node = shutil.which("node")
        self.assertIsNotNone(node, "node (22.6+) is needed to execute the switch")
        with tempfile.TemporaryDirectory() as tmp:
            for name, path in STAGED.items():
                shutil.copy(path, os.path.join(tmp, name))
            for suite in NODE_SUITES:
                shutil.copy(os.path.join(HERE, suite), os.path.join(tmp, suite))
            run = subprocess.run(
                [node, "--experimental-strip-types", "--no-warnings", "--test",
                 *[os.path.join(tmp, suite) for suite in NODE_SUITES]],
                capture_output=True, text=True, timeout=120, cwd=tmp,
            )
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertRegex(run.stdout, re.compile(r"^# fail 0$", re.M), run.stdout)
        passed = re.search(r"^# pass (\d+)$", run.stdout, re.M)
        self.assertIsNotNone(passed, run.stdout)
        self.assertGreaterEqual(int(passed.group(1)), 20)


class TestTwoFactorSignIn(unittest.TestCase):
    """Queue item 253: the web sign-in answers the platform's two-factor code
    (core pulsar/two_factor_login.py), as auth_sdk's Dart sheet does (Users
    #200), so the hub's web panel can sign in at the platform address."""

    def test_the_code_step_is_installed_and_used_by_both_sign_ins(self):
        by_from = {e["from"]: e["to"] for e in load_manifest()["installs"]}
        self.assertEqual(by_from.get("templates/components/custom/two-factor-step.tsx"),
                         "components/custom/two-factor-step.tsx")
        for view in (os.path.join(AUTH_GROUP, "login", "login-view.tsx"),
                     os.path.join(TEMPLATES, "components", "custom", "paas-login.tsx")):
            with self.subTest(view=os.path.basename(view)):
                src = read(view)
                self.assertIn('from "@/components/custom/two-factor-step"', src)
                self.assertRegex(src, r'state\??\.status === "two_factor"')
                self.assertIn("<TwoFactorStep", src)

    def test_the_step_reuses_the_platform_two_factor(self):
        helper = read(os.path.join(AUTH_GROUP, "two-factor.ts"))
        self.assertIn('"api.user.verify_login_otp"', helper)
        self.assertNotIn("\nimport ", helper)  # staged flat by the node suite
        step = read(os.path.join(TEMPLATES, "components", "custom", "two-factor-step.tsx"))
        self.assertIn('autoComplete="one-time-code"', step)
        self.assertIn("verifyTwoFactorCode", step)

    def test_every_word_of_the_step_is_in_both_languages(self):
        step = read(os.path.join(TEMPLATES, "components", "custom", "two-factor-step.tsx"))
        keys = set(re.findall(r't\("auth\.(two_factor_[a-z_]+)"\)', step))
        self.assertGreaterEqual(len(keys), 10)
        words = json.loads(read(os.path.join(TEMPLATES, "app", "lib", "i18n", "sdk", "auth.json")))
        for lang in ("en", "af"):
            with self.subTest(lang=lang):
                self.assertEqual(keys - set(words[lang]["auth"]), set())

    def test_the_sign_in_with_a_code_under_node(self):
        """auth.ts and actions.ts themselves, with their packages stubbed
        (tests/two-factor-stubs/): today's sign-in unchanged, the challenge,
        a right, a wrong and a spent code, and the same site for the code."""
        node = shutil.which("node")
        self.assertIsNotNone(node, "node (22.6+) is needed to run the sign-in")
        suite = "two-factor-sign-in.test.mts"
        with tempfile.TemporaryDirectory() as tmp:
            for name in ("auth.ts", "actions.ts", "two-factor.ts"):
                shutil.copy(os.path.join(AUTH_GROUP, name), os.path.join(tmp, name))
            shutil.copy(os.path.join(HERE, suite), os.path.join(tmp, suite))
            shutil.copytree(os.path.join(HERE, "two-factor-stubs"), os.path.join(tmp, "two-factor-stubs"))
            run = subprocess.run(
                [node, "--experimental-strip-types", "--no-warnings",
                 "--import", "./two-factor-stubs/register.mjs", "--test", suite],
                capture_output=True, text=True, timeout=120, cwd=tmp,
            )
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertRegex(run.stdout, re.compile(r"^# fail 0$", re.M), run.stdout)
        passed = re.search(r"^# pass (\d+)$", run.stdout, re.M)
        self.assertIsNotNone(passed, run.stdout)
        self.assertGreaterEqual(int(passed.group(1)), 10)


class TestGatewayBypassesAreMarked(unittest.TestCase):
    # Ray's rule: every client call goes through rokct.platform.api; a raw
    # /api/method/ fetch is allowed only when there is no other way, and
    # then says why on the line above it.
    def test_every_raw_method_fetch_says_why(self):
        lines = read(os.path.join(AUTH_GROUP, "auth.ts")).splitlines()
        hits = [i for i, line in enumerate(lines) if "fetch(" in line and "/api/method/" in line]
        self.assertTrue(hits, "expected the native /api/method/login bypass")
        for i in hits:
            with self.subTest(line=i + 1):
                self.assertIn("// bypasses gateway:", lines[i - 1])
                self.assertIn("sid", lines[i - 1])


if __name__ == "__main__":
    unittest.main()
