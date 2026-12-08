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

// /link-workspace: see components/custom/link-workspace-handoff.tsx.

"use client";

import React, { useEffect, useState } from "react";

import { LinkWorkspaceHandoff, appLinkFor } from "@/components/custom/link-workspace-handoff";

export default function LinkWorkspacePage() {
  const [link, setLink] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setLink(appLinkFor(window.location.search));
    setReady(true);
  }, []);
  return ready ? <LinkWorkspaceHandoff link={link} /> : null;
}
