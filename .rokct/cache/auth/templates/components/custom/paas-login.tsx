/*
 * Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, version 3.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

import { login, ActionState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Branding } from "@/components/custom/branding";
import { SiteCredit } from "@/components/custom/site-credit";
// Added at seed time: the source file referenced PLATFORM_NAME without
// importing it (masked upstream by `typescript.ignoreBuildErrors`).
import { PLATFORM_NAME } from "@/app/config/platform";
import { TwoFactorStep, type TwoFactorPending } from "@/components/custom/two-factor-step";
import React from "react";

import t from "@/app/lib/i18n";
const P_ID = "password";

/**
 * The tenant portal login. The site it signs in against is the `site_name`
 * query parameter when present (an explicit link to a portal), else the
 * `tenantSite` the login route passed from the `x-rokct-tenant-site`
 * header middleware.ts set for a resolved tenant host (auth_sdk 1.7.0),
 * else nothing - in which case the visitor is sent to the landing page.
 * The login posts to `https://${site_name}` and nowhere else.
 */
export function PaaSLogin({ tenantSite = null }: { tenantSite?: string | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const siteName = searchParams.get("site_name") || tenantSite || null;

  const [email, setEmail] = useState("");
  const [isSuccessful, setIsSuccessful] = useState(false);

  const [state, formAction] = useActionState<ActionState, FormData>(login, {
    status: "idle",
  });
  // Set while the site waits for the two-factor code (queue item 253).
  const [twoFactor, setTwoFactor] = useState<TwoFactorPending | null>(null);

  useEffect(() => {
    if (!siteName) {
      router.push("/landing");
    }
  }, [siteName, router]);

  useEffect(() => {
    if (state?.status === "success") {
      setIsSuccessful(true);
      router.refresh();
    } else if (state?.status === "two_factor" && state.twoFactor) {
      setTwoFactor(state.twoFactor);
    } else if (state?.status === "failed") {
      toast.error("Login Failed", {
        description: state.error,
      });
    }
  }, [state, router]);

  const handleSubmit = (formData: FormData) => {
    setEmail(formData.get("email") as string);
    if (siteName) {
      formData.append("site_name", siteName);
    }
    // Flag this as a PaaS login attempt
    formData.append("is_paas", "true");
    formAction(formData);
  };

  if (!siteName) {
    return null; // Don't render anything while redirecting
  }

  return (
    <div className="flex flex-col min-h-screen bg-black text-white">
      <main className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-md p-8 space-y-8 bg-gray-900 rounded-lg border border-gray-800">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold tracking-tighter italic">
              {t("auth.login_to")} <Branding />
            </h1>
            <p className="text-gray-400">
              {t("auth.enter_your_credentials_to_access_your_dashboard")}
            </p>
          </div>

          {twoFactor ? (
            <TwoFactorStep
              email={email}
              pending={twoFactor}
              onSignedIn={() => {
                setIsSuccessful(true);
                router.refresh();
              }}
              onBack={(error) => {
                setTwoFactor(null);
                if (error) toast.error("Login Failed", { description: error });
              }}
              inputClassName="bg-gray-800 border-gray-700 text-white text-center text-lg tracking-[0.5em] font-mono"
              buttonClassName="w-full rounded-md bg-white text-black hover:bg-gray-200 py-2 font-medium disabled:opacity-60"
              mutedClassName="text-gray-400"
              titleClassName="text-white"
            />
          ) : (
          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t("auth.email")}</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="name@company.co"
                required
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={P_ID}>{t("auth.password")}</Label>
              <Input
                id={P_ID}
                name="password"
                type="password"
                required
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-white text-black hover:bg-gray-200"
            >
              {t("auth.sign_in")}
            </Button>
          </form>
          )}

          <div className="text-center text-sm text-gray-500">
            Logging in to tenant:{" "}
            <span className="text-white font-mono">{siteName}</span>
          </div>
        </div>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t border-gray-800">
        {/* base_sdk 1.54.0's site credit (auth_sdk 1.10.2; Ray, 2026-10-31:
            "all site will be copyright sitename then built with love (as
            heart) by ROKCT"): `© <year> <PLATFORM_NAME> · Built with ♥ by
            ROKCT`, in this footer's own type. */}
        <SiteCredit siteName={PLATFORM_NAME} className="text-xs text-gray-500" />
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link
            className="text-xs hover:underline underline-offset-4 text-gray-500"
            href="#"
          >
            {t("auth.terms_of_service")}
          </Link>
          <Link
            className="text-xs hover:underline underline-offset-4 text-gray-500"
            href="#"
          >
            {t("auth.privacy")}
          </Link>
        </nav>
      </footer>
    </div>
  );
}
