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

import { PLATFORM_NAME } from "./constants";
export * from "./constants";

export interface PlatformBranding {
  name: string;
  code: string;
  before: string;
  after: string;
  style?: Record<string, string | number>;
}

const BRANDING: PlatformBranding = {
  name: PLATFORM_NAME,
  code: "",
  before: PLATFORM_NAME,
  after: "",
};

/** The site's name. The header adds the visitor's country from their time zone (agent_sdk). */
export function getBrandingSync(): PlatformBranding {
  return BRANDING;
}

export async function getGuestBranding(): Promise<PlatformBranding> {
  return BRANDING;
}

export const getBranding = () => PLATFORM_NAME;
