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

// The two-factor code step of the web sign-in (queue item 253), the web
// twin of auth_sdk's Dart TwoFactorCodeSheet (Users #200): same words, same
// rules. It takes the place of the email and password in the sign-in card
// once the password was right and the site wants a code. A wrong code asks
// again on the same challenge with a red line; a spent challenge (expired,
// too many wrong codes) goes back to the password with the server's line.
// On the first sign-in it offers the set-up link for an authenticator app,
// the key to type by hand, and a copy button (a computer cannot open the
// otpauth:// link itself).

import React, { FormEvent, useState } from "react";
import { toast } from "sonner";

import { ActionState, verifyTwoFactorCode } from "@/app/(auth)/actions";
import {
  WRONG_CODE_MESSAGE,
  cleanCode,
  groupedKey,
  setupKeyOf,
} from "@/app/(auth)/two-factor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import t from "@/app/lib/i18n";

export type TwoFactorPending = NonNullable<ActionState["twoFactor"]>;

const CONTROL = "bg-background border border-input text-center text-lg tracking-[0.5em] font-mono";
const BUTTON =
  "w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2.5 rounded-lg shadow-md disabled:opacity-60";

export function TwoFactorStep({
  email,
  pending,
  onSignedIn,
  onBack,
  inputClassName = CONTROL,
  buttonClassName = BUTTON,
  mutedClassName = "text-muted-foreground",
  titleClassName = "text-foreground",
}: {
  email: string;
  pending: TwoFactorPending;
  /** The code was right: the session cookie is set. */
  onSignedIn: () => void;
  /** Back to the password, with the server's line when the challenge is spent. */
  onBack: (error?: string) => void;
  inputClassName?: string;
  buttonClassName?: string;
  mutedClassName?: string;
  titleClassName?: string;
}) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [challenge, setChallenge] = useState(pending);
  const firstTime = Boolean(challenge.setupUri);
  const key = setupKeyOf(challenge.setupUri);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const result = await verifyTwoFactorCode({
      email,
      challenge: challenge.challenge,
      code,
      siteName: challenge.siteName,
      setupUri: challenge.setupUri,
    });
    setBusy(false);
    if (result.status === "success") {
      onSignedIn();
    } else if (result.status === "two_factor") {
      if (result.twoFactor) setChallenge(result.twoFactor);
      setCode("");
      setError(
        result.error === WRONG_CODE_MESSAGE || !result.error
          ? t("auth.two_factor_wrong_code")
          : result.error,
      );
    } else {
      onBack(result.error);
    }
  };

  const copySetupLink = async () => {
    if (!challenge.setupUri) return;
    try {
      await navigator.clipboard.writeText(challenge.setupUri);
      toast.success(t("auth.two_factor_copied"));
    } catch {
      setError(t("auth.two_factor_copy_failed"));
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 relative" aria-busy={busy}>
      <div className="flex flex-col gap-1 text-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary">
          {t("auth.two_factor_tag")}
        </span>
        <h2 className={`text-xl font-semibold ${titleClassName}`}>{t("auth.two_factor_title")}</h2>
        <p className={`text-sm ${mutedClassName}`}>
          {firstTime ? t("auth.two_factor_first_sub") : t("auth.two_factor_sub")}
        </p>
      </div>

      {firstTime && (
        <div className="flex flex-col gap-2 rounded-xl border border-border p-4">
          <a href={challenge.setupUri ?? undefined} className={`${buttonClassName} text-center`}>
            {t("auth.two_factor_add_app")}
          </a>
          {key && (
            <p className={`text-xs text-center ${mutedClassName}`}>
              {t("auth.two_factor_key")}{" "}
              <span className={`font-mono select-all break-all ${titleClassName}`}>{groupedKey(key)}</span>
            </p>
          )}
          <button
            type="button"
            onClick={copySetupLink}
            className="text-sm font-semibold text-primary hover:text-primary/80"
          >
            {t("auth.two_factor_copy_link")}
          </button>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="two_factor_code" className={`font-normal ${mutedClassName}`}>
          {t("auth.two_factor_code_label")}
        </Label>
        <Input
          id="two_factor_code"
          name="two_factor_code"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={6}
          placeholder="000000"
          value={code}
          onChange={(e) => {
            setCode(cleanCode(e.target.value));
            if (error) setError(null);
          }}
          aria-invalid={Boolean(error)}
          className={inputClassName}
          required
        />
        {error && (
          <p role="alert" className="text-sm text-red-500 text-center">
            {error}
          </p>
        )}
      </div>

      <button type="submit" disabled={busy || code.length !== 6} className={buttonClassName}>
        {t("auth.two_factor_sign_in")}
      </button>

      <div className="text-center text-sm">
        <button
          type="button"
          onClick={() => onBack()}
          disabled={busy}
          className={`${mutedClassName} hover:underline disabled:opacity-60`}
        >
          {t("auth.two_factor_back")}
        </button>
      </div>
    </form>
  );
}
