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

import { useActionState, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PLATFORM_NAME, getGuestBranding } from "@/app/config/platform";
import { brandHeadingLabel } from "@/app/(auth)/login/brand-heading";
import { toast } from "sonner";
import { login, ActionState } from "@/app/(auth)/actions";
import { withReturnPath } from "@/app/(auth)/return-to";
import { AuthForm } from "@/components/custom/auth-form";
import { SubmitButton } from "@/components/custom/submit-button";
import { SiteShell, SiteShellLogo } from "@/components/custom/site-shell";
import { TwoFactorStep, type TwoFactorPending } from "@/components/custom/two-factor-step";
import React from "react";

import t from "@/app/lib/i18n";
/** `next`: the same-site path to land on once signed in (auth_sdk 1.9.0). */
export function LoginView({ next = null }: { next?: string | null } = {}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [state, formAction] = useActionState<ActionState, FormData>(login, {
    status: "idle",
  });
  // Set while the site waits for the two-factor code (queue item 253).
  const [twoFactor, setTwoFactor] = useState<TwoFactorPending | null>(null);

  const handleSubmit = (formData: FormData) => {
    setEmail(formData.get("email") as string);
    formAction(formData);
  };

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  const signedIn = React.useCallback(() => {
    // Back to the page that sent them here, else let middleware redirect.
    if (next) router.replace(next);
    else router.refresh();
  }, [next, router]);

  useEffect(() => {
    if (state.status === "success") {
      signedIn();
    } else if (state.status === "two_factor" && state.twoFactor) {
      setTwoFactor(state.twoFactor);
    } else if (state.status === "failed") {
      toast.error("Invalid credentials!");
    }
  }, [state, signedIn]);

  return (
    <SiteShell
        openLoginPopup={() => handleNavigation("/login")}
        openSignupPopup={() => handleNavigation(withReturnPath("/register", next))}
    >
      <div className="flex-1 flex flex-col items-center justify-center bg-background p-4">
        <div className="w-full max-w-md space-y-8">
          {/* Header Section */}
          <div className="flex flex-col items-center text-center">
            {/* The site's mark: SiteShellLogo, the same one its header shows. */}
            <div className="mb-4">
              <SiteShellLogo size={56} />
            </div>
            {/*
              The brand, not the address: a dotted PLATFORM_NAME folds to its
              stem here (./brand-heading.ts, base_sdk's `brandStemLabel`
              rule), so a shell named after its domain still says "Welcome to
              Supacharge". A name with no dot is untouched.
            */}
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Welcome to {brandHeadingLabel(PLATFORM_NAME)}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("auth.sign_in_to_your_account_to_continue")}
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-card border border-border backdrop-blur-sm rounded-2xl shadow-xl p-8">
            {twoFactor ? (
              <TwoFactorStep
                email={email}
                pending={twoFactor}
                onSignedIn={signedIn}
                onBack={(error) => {
                  setTwoFactor(null);
                  if (error) toast.error(error);
                }}
              />
            ) : (
              <AuthForm action={handleSubmit} defaultEmail={email} mode="login">
                <SubmitButton className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2.5 rounded-lg shadow-md transition-all duration-200 ease-in-out transform hover:scale-[1.02]">
                  {t("auth.sign_in")}
                </SubmitButton>
              </AuthForm>
            )}

            {/*
              No "Or continue with" divider: this form ships no OAuth/social
              provider buttons, so the divider labelled an empty list. Bring
              it back in the same commit that adds the first provider button.
            */}
            <div className={twoFactor ? "hidden" : "mt-6"}>
              <div className="text-center text-sm">
                <Link
                  href={withReturnPath("/register", next)}
                  className="font-semibold text-primary hover:text-primary/80"
                >
                  {t("auth.create_an_account")}
                </Link>
              </div>
              <div className="mt-2 text-center text-xs">
                <Link
                  href={"/forgot" + "-password"}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("auth.forgot_password")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
