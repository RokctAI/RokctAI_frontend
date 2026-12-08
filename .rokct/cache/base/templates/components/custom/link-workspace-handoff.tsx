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

// The Sticks workspace-link email's button lands here (hub, control
// workspace_link). Where the Sticks app holds a verified Android App Link
// for this host, Android opens the app straight from the email and this
// page never shows. Otherwise the page hands the same link to the app's
// own scheme (usesticks://link-workspace, base_sdk IncomingLinks), which
// opens Sticks on Android and Windows. With no app on this device, the
// page says to type the code from the same email instead. Nothing here
// reads or sends the token; it only passes it on to the app.

"use client";

import React, { useEffect, useState } from "react";

const SCHEME = "usesticks";

export function appLinkFor(search: string): string | null {
  const q = new URLSearchParams(search);
  const t = q.get("t") ?? "";
  const e = q.get("e") ?? "";
  if (!t || !e) return null;
  return `${SCHEME}://link-workspace?t=${encodeURIComponent(t)}&e=${encodeURIComponent(e)}`;
}

export function LinkWorkspaceHandoff({ link, autoOpen = true }: { link: string | null; autoOpen?: boolean }) {
  const [tried, setTried] = useState(false);
  useEffect(() => {
    if (!autoOpen || !link) return;
    window.location.href = link;
    const t = window.setTimeout(() => setTried(true), 1500);
    return () => window.clearTimeout(t);
  }, [link, autoOpen]);

  return (
    <main style={{ minHeight: "100vh", background: "#F6F4EF", color: "#141414", display: "flex",
      alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "Inter, system-ui, sans-serif" }}>
      <div style={{ maxWidth: 360, width: "100%", textAlign: "center" }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, margin: "0 0 12px" }}>
          {link ? (tried ? "Open Sticks" : "Opening Sticks…") : "This link has no code"}
        </h1>
        <p style={{ fontSize: 16, lineHeight: 1.5, color: "#6A675F", margin: "0 0 28px" }}>
          {link
            ? "If Sticks didn't open, type the 6-digit code from the same email in the app."
            : "Type the 6-digit code from the email in the Sticks app."}
        </p>
        {link && (
          <a href={link} style={{ display: "block", background: "#141414", color: "#F6F4EF", borderRadius: 28,
            padding: "16px 0", fontSize: 16, fontWeight: 600, textDecoration: "none" }}>
            Open Sticks
          </a>
        )}
      </div>
    </main>
  );
}

