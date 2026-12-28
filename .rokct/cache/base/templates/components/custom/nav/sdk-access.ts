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

// base_sdk 1.74.0: on the one Pulsar site a business may use only the SDKs its plan lists, and the server refuses
// the rest (core pulsar standard 3). This keeps their links off the menus too (Ray, 2026-12-19: "So in one site you
// will also hide buttons in nextjs?"). Pure rules, no React: the menus pass in the session's SDK list (auth_sdk puts
// Pulsar's api.system.my_sdks answer on session.user.sdks).
//
// A list that is missing (not signed in yet, an older backend, business mode off) or "*" means every SDK, so nothing
// is hidden by mistake: a link left showing only reaches a page whose calls the server refuses.

/** A business's SDK list: SDK folder names, "*" for every SDK, or nothing yet. */
export type SdkList = readonly string[] | "*" | null | undefined;

/**
 * The page routes each SDK installs, from the SDKs' own nextjs manifests (core scripts/gen_sdk_routes.py over a
 * checkout of every SDK repo). Core and Users pages are never gated, and a route two SDKs install is left out. A
 * route not here belongs to no gated SDK and always shows.
 */
export const SDK_ROUTES: Readonly<Record<string, string>> = {
  "/admin/business/payment-payloads": "gateways",
  "/admin/business/wallet": "wallet",
  "/admin/calendar": "lms",
  "/admin/content/banners": "promotions",
  "/admin/content/brands": "products",
  "/admin/content/gallery": "products",
  "/admin/content/stories": "promotions",
  "/admin/customers/payments/sellers": "gateways",
  "/admin/customers/subscribers": "promotions",
  "/admin/customers/wallets": "wallet",
  "/admin/finance/customer-subscriptions": "loyalty",
  "/admin/finance/payouts": "gateways",
  "/admin/finance/payouts/requests": "gateways",
  "/admin/finance/sales": "gateways",
  "/admin/finance/subscriptions": "gateways",
  "/admin/finance/transactions": "gateways",
  "/admin/finance/wallet": "wallet",
  "/admin/logistics/location-types": "delivery",
  "/admin/marketing/ads": "promotions",
  "/admin/marketing/bonuses": "loyalty",
  "/admin/marketing/cashback": "loyalty",
  "/admin/marketing/packages": "subscriptions",
  "/admin/marketing/referrals": "loyalty",
  "/admin/marketing/subscribers": "promotions",
  "/admin/orders": "orders",
  "/admin/orders/bookings": "booking",
  "/admin/orders/parcel": "orders",
  "/admin/orders/refunds": "orders",
  "/admin/orders/reviews": "orders",
  "/admin/orders/scheduled": "orders",
  "/admin/orders/settings": "orders",
  "/admin/pos": "orders",
  "/admin/products": "products",
  "/admin/products/categories": "products",
  "/admin/products/extras": "products",
  "/admin/products/receipts": "products",
  "/admin/products/reviews": "products",
  "/admin/reports/categories": "products",
  "/admin/reports/orders": "orders",
  "/admin/reports/products": "products",
  "/admin/reports/revenue": "orders",
  "/admin/reports/stock": "products",
  "/admin/reports/variation": "products",
  "/admin/settings/payments": "gateways",
  "/admin/shops": "merchants",
  "/admin/shops/[id]": "merchants",
  "/admin/shops/categories": "products",
  "/admin/shops/reviews": "merchants",
  "/admin/shops/tags": "merchants",
  "/admin/shops/units": "products",
  "/admin/support/reviews": "orders",
  "/admin/support/tickets": "support",
  "/handson/all/accounting": "erp",
  "/handson/all/agent": "agent",
  "/handson/all/crm": "crm",
  "/handson/all/hrms": "erp",
  "/handson/all/lending": "polaris",
  "/handson/all/lms": "lms",
  "/handson/all/projects": "productivity",
  "/handson/all/replay": "replay",
  "/handson/all/subscriptions": "subscriptions",
  "/handson/all/workspace": "productivity",
  "/handson/bills": "erp",
  "/handson/bookings": "crm",
  "/handson/business": "erp",
  "/handson/customers": "erp",
  "/handson/enquiries": "crm",
  "/handson/invoices": "erp",
  "/handson/leave": "hrms",
  "/handson/problems": "support",
  "/handson/products": "erp",
  "/handson/quotes": "erp",
  "/handson/stock": "erp",
  "/handson/tasks": "productivity",
  "/handson/websites": "hosting",
  "/manager/booking/reservations": "booking",
  "/manager/booking/reservations/[id]": "booking",
  "/manager/booking/tables": "booking",
  "/manager/bookings": "booking",
  "/manager/bookings/[id]": "booking",
  "/manager/business/ads": "promotions",
  "/manager/business/subscriptions": "subscriptions",
  "/manager/content/brands": "products",
  "/manager/content/stories": "promotions",
  "/manager/customers": "merchants",
  "/manager/finance/payouts": "gateways",
  "/manager/finance/transactions": "gateways",
  "/manager/finance/wallet": "wallet",
  "/manager/invites": "merchants",
  "/manager/marketing/bonuses": "loyalty",
  "/manager/marketing/coupons": "promotions",
  "/manager/orders": "orders",
  "/manager/orders/[id]": "orders",
  "/manager/orders/parcels": "orders",
  "/manager/orders/parcels/[id]": "orders",
  "/manager/orders/refunds": "orders",
  "/manager/orders/reviews": "orders",
  "/manager/pos": "orders",
  "/manager/products": "products",
  "/manager/products/[id]": "products",
  "/manager/products/categories": "products",
  "/manager/products/combos": "products",
  "/manager/products/extras": "products",
  "/manager/products/menus": "products",
  "/manager/products/receipts": "products",
  "/manager/restaurant/branches": "merchants",
  "/manager/restaurant/kitchens": "kitchen",
  "/manager/restaurant/staff": "merchants",
  "/manager/settings": "merchants",
  "/manager/settings/booking": "booking",
  "/manager/settings/gallery": "products",
  "/manager/settings/parcel": "orders",
  "/manager/settings/working-hours": "merchants",
  "/portal/loan-quote": "polaris",
};

/** True when the list lets the business use sdk. */
export function sdkAllowed(sdks: SdkList, sdk: string | null | undefined): boolean {
  if (!sdk || sdks == null || sdks === "*" || !Array.isArray(sdks)) return true;
  return sdks.includes(sdk);
}

/** The SDK that owns a page: its own route, else the nearest parent route an SDK installs. */
export function sdkOfRoute(url: string | null | undefined): string | null {
  let path = String(url || "").split(/[?#]/)[0].replace(/\/+$/, "");
  while (path) {
    const owner = SDK_ROUTES[path];
    if (owner) return owner;
    path = path.slice(0, path.lastIndexOf("/"));
  }
  return null;
}

/** True when the page's SDK is on the business's list (or the page belongs to no gated SDK). */
export function routeAllowed(sdks: SdkList, url: string | null | undefined): boolean {
  return sdkAllowed(sdks, sdkOfRoute(url));
}

/** A menu entry: a link, or a group of links (optionally with an explicit sdk). */
export interface SdkNavItem {
  url?: string;
  sdk?: string;
  items?: readonly SdkNavItem[];
}

/**
 * The menu without the links of SDKs off the list. A group keeps only its allowed links and goes when none is
 * left; a group with an explicit sdk goes as a whole.
 */
export function visibleNav<T extends SdkNavItem>(items: readonly T[], sdks: SdkList): T[] {
  const out: T[] = [];
  for (const item of items) {
    if (!sdkAllowed(sdks, item.sdk)) continue;
    if (item.items) {
      const kept = visibleNav(item.items, sdks);
      if (kept.length === 0) continue;
      out.push({ ...item, items: kept } as T);
    } else if (routeAllowed(sdks, item.url)) {
      out.push(item);
    }
  }
  return out;
}
