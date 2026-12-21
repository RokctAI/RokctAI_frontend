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

// Warms the Sticks landing's hub cache when the server starts (agent_sdk
// 1.45.6), so the first visitor after a deploy does not wait on the hub
// for plans and price rates. Never throws: a failed warm-up only means the
// first page view fills the cache instead.

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { loadSticksPlans, loadPriceRates } = await import("./components/custom/landing/sticks-sources.server");
  void Promise.all([loadSticksPlans(), loadPriceRates()]).catch(() => undefined);
}
