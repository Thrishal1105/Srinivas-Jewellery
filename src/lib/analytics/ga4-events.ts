import type { AppLocale } from "@/types/locale";

export const STANDARD_GA4_EVENT_NAMES = [
  "page_view",
  "view_item",
  "view_category",
  "view_collection",
  "search",
  "add_to_wishlist",
  "whatsapp_click",
  "language_switch",
] as const;

export type StandardGa4EventName = (typeof STANDARD_GA4_EVENT_NAMES)[number];

export interface Ga4EventPayloads {
  page_view: {
    page_path: string;
    locale: AppLocale;
    page_title?: string;
  };
  view_item: {
    item_id: string;
    item_name: string;
    item_category?: string;
    material?: string;
    purity?: string;
    locale: AppLocale;
  };
  view_category: {
    category_slug: string;
    material_slug?: string;
    locale: AppLocale;
  };
  view_collection: {
    collection_slug: string;
    locale: AppLocale;
  };
  search: {
    search_term: string;
    results_count?: number;
    locale: AppLocale;
  };
  add_to_wishlist: {
    item_id: string;
    item_name: string;
    sku: string;
    action: "add" | "remove";
    locale: AppLocale;
  };
  whatsapp_click: {
    source:
      | "floating"
      | "pdp"
      | "product_card"
      | "custom_order"
      | "homepage"
      | "contact"
      | "wishlist";
    item_id?: string;
    sku?: string;
    item_name?: string;
    locale: AppLocale;
  };
  language_switch: {
    from_locale: AppLocale;
    to_locale: AppLocale;
    page_path: string;
  };
}

const FORBIDDEN_ANALYTICS_KEYS = new Set([
  "email",
  "phone",
  "phone_number",
  "mobile",
  "customer_name",
  "price",
  "mrp",
  "cost",
  "rate",
  "amount",
  "value",
  "currency",
  "token",
  "cookie",
  "password",
  "authorization",
  "user_id",
  "ip",
  "ip_address",
]);

function scrubAnalyticsString(input: string): string {
  return input
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted]")
    .replace(/\b(?:\+?91[-\s]?)?[6-9]\d{9}\b/g, "[redacted]");
}

export function sanitizeGa4Params(
  params: Record<string, unknown>,
): Record<string, string | number | boolean> {
  const safe: Record<string, string | number | boolean> = {};
  for (const [key, raw] of Object.entries(params)) {
    const lower = key.toLowerCase();
    if (FORBIDDEN_ANALYTICS_KEYS.has(lower)) continue;
    if (raw === undefined || raw === null || raw === "") continue;
    if (typeof raw === "string") {
      safe[key] = scrubAnalyticsString(raw).slice(0, 120);
    } else if (typeof raw === "number" && Number.isFinite(raw)) {
      safe[key] = raw;
    } else if (typeof raw === "boolean") {
      safe[key] = raw;
    }
  }
  return safe;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackGaEvent<K extends StandardGa4EventName>(
  eventName: K,
  params: Ga4EventPayloads[K],
): void {
  if (typeof window === "undefined") return;
  if (typeof window.gtag !== "function") return;
  const safeParams = sanitizeGa4Params(params as Record<string, unknown>);
  try {
    window.gtag("event", eventName, safeParams);
  } catch {
    // Analytics must never interrupt storefront interactions
  }
}
