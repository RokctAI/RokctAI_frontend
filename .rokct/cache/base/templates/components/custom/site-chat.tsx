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

// The site's chat, mounted once by the theme seam (./theme-provider.tsx) on every page. Nothing registered: nothing drawn.
// What the Stick may know (config.facts) stays on the server. It reads no request, so a page stays as static as it was.

import { loadSiteChat, lookCss } from "@/components/custom/landing/site-chat";
import { SiteChatClient } from "@/components/custom/site-chat.client";

export async function SiteChat() {
  const config = await loadSiteChat();
  if (!config) return null;
  const { business, greeting, note, link, other, pupils } = config;
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: lookCss(config) }} />
      <SiteChatClient business={business} greeting={greeting} note={note} link={link} other={other} pupils={pupils} />
    </>
  );
}
