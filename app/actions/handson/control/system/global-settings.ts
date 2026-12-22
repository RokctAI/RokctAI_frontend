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

"use server";

// base_sdk's shared menu reads these. This site has no backend, so they are
// fixed and nothing can switch them.
export interface GlobalSettings {
  isBetaMode: boolean;
  isDebugMode: boolean;
}

export interface GlobalSettingsToggleResult {
  success: boolean;
  isBetaMode?: boolean;
  isDebugMode?: boolean;
  error?: string;
}

const NO_BACKEND = "This site has no backend";

export async function getGlobalSettings(): Promise<GlobalSettings> {
  return { isBetaMode: false, isDebugMode: false };
}

export async function toggleBetaMode(): Promise<GlobalSettingsToggleResult> {
  return { success: false, error: NO_BACKEND };
}

export async function toggleDebugMode(): Promise<GlobalSettingsToggleResult> {
  return { success: false, error: NO_BACKEND };
}
