import "server-only";
import { BetaAnalyticsDataClient } from "@google-analytics/data";

export interface Ga4TelemetryReport {
  connected: boolean;
  lastUpdatedAt?: string;
  activeUsers30d: number;
  sessions30d: number;
  whatsappClicks30d: number;
  searches30d: number;
  wishlistAdds30d: number;
  languageSwitches30d: number;
  localeSplit: { enViews: number; teViews: number };
  topProductPaths: Array<{ path: string; views: number }>;
  message?: string;
}

const GA4_CACHE_TTL_MS = 5 * 60 * 1000;
let cachedReport: { expiresAt: number; payload: Ga4TelemetryReport } | null = null;

export function isGa4DataApiConfigured(): boolean {
  return Boolean(
    process.env.GA_PROPERTY_ID?.trim() &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() &&
      process.env.GOOGLE_PRIVATE_KEY?.trim(),
  );
}

export async function getGa4TelemetryReport(): Promise<Ga4TelemetryReport> {
  if (!isGa4DataApiConfigured()) {
    return {
      connected: false,
      activeUsers30d: 0,
      sessions30d: 0,
      whatsappClicks30d: 0,
      searches30d: 0,
      wishlistAdds30d: 0,
      languageSwitches30d: 0,
      localeSplit: { enViews: 0, teViews: 0 },
      topProductPaths: [],
      message:
        "Configure GA_PROPERTY_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, and GOOGLE_PRIVATE_KEY in environment variables to enable live GA4 reporting.",
    };
  }

  if (cachedReport && Date.now() < cachedReport.expiresAt) {
    return cachedReport.payload;
  }

  try {
    const property = `properties/${process.env.GA_PROPERTY_ID!.trim()}`;
    const client = new BetaAnalyticsDataClient({
      credentials: {
        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!.trim(),
        private_key: process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n"),
      },
    });

    const [[overviewRes], [eventsRes], [pathsRes]] = await Promise.all([
      client.runReport({
        property,
        dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
        metrics: [{ name: "activeUsers" }, { name: "sessions" }],
      }),
      client.runReport({
        property,
        dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
        dimensions: [{ name: "eventName" }],
        metrics: [{ name: "eventCount" }],
      }),
      client.runReport({
        property,
        dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
        dimensions: [{ name: "pagePath" }],
        metrics: [{ name: "screenPageViews" }],
        limit: 25,
      }),
    ]);

    const overviewRow = overviewRes.rows?.[0];
    const activeUsers30d = Number(overviewRow?.metricValues?.[0]?.value ?? 0);
    const sessions30d = Number(overviewRow?.metricValues?.[1]?.value ?? 0);

    const eventCounts = new Map<string, number>();
    for (const row of eventsRes.rows ?? []) {
      const name = row.dimensionValues?.[0]?.value ?? "";
      const count = Number(row.metricValues?.[0]?.value ?? 0);
      eventCounts.set(name, count);
    }

    let enViews = 0;
    let teViews = 0;
    const topProductPaths: Array<{ path: string; views: number }> = [];

    for (const row of pathsRes.rows ?? []) {
      const p = row.dimensionValues?.[0]?.value ?? "";
      const views = Number(row.metricValues?.[0]?.value ?? 0);
      if (p.startsWith("/te")) teViews += views;
      else if (p.startsWith("/en")) enViews += views;
      if ((p.startsWith("/en/product/") || p.startsWith("/te/product/")) && topProductPaths.length < 10) {
        topProductPaths.push({ path: p, views });
      }
    }

    const payload: Ga4TelemetryReport = {
      connected: true,
      lastUpdatedAt: new Date().toISOString(),
      activeUsers30d,
      sessions30d,
      whatsappClicks30d: eventCounts.get("whatsapp_click") ?? 0,
      searches30d: eventCounts.get("search") ?? 0,
      wishlistAdds30d: eventCounts.get("add_to_wishlist") ?? 0,
      languageSwitches30d: eventCounts.get("language_switch") ?? 0,
      localeSplit: { enViews, teViews },
      topProductPaths,
    };

    cachedReport = {
      expiresAt: Date.now() + GA4_CACHE_TTL_MS,
      payload,
    };
    return payload;
  } catch (err) {
    return {
      connected: false,
      activeUsers30d: 0,
      sessions30d: 0,
      whatsappClicks30d: 0,
      searches30d: 0,
      wishlistAdds30d: 0,
      languageSwitches30d: 0,
      localeSplit: { enViews: 0, teViews: 0 },
      topProductPaths: [],
      message:
        err instanceof Error
          ? `GA4 Data API unavailable: ${err.message}`
          : "Unable to query GA4 Data API.",
    };
  }
}
