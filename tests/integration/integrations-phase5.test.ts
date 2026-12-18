// @vitest-environment node
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => [],
    set: () => {},
  }),
}));
vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...args: never[]) => Promise<unknown>>(fn: T) => fn,
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));

import {
  cloudinarySignRequestSchema,
  createSignedUploadParams,
} from "@/lib/cloudinary/config";
import {
  buildCloudinaryUrl,
  buildCloudinaryVideoPoster,
} from "@/lib/cloudinary/urls";
import {
  sanitizeGa4Params,
  STANDARD_GA4_EVENT_NAMES,
} from "@/lib/analytics/ga4-events";
import { getGa4TelemetryReport } from "@/lib/analytics/ga4-data";
import {
  parseCsvImportRows,
  runBulkImportJob,
  validateNormalizedImportRow,
} from "@/lib/imports/parser";
import {
  extractAuthorizedProductsFromHtml,
  isDisallowedIpAddress,
  safeFetchAllowlistedResource,
  validateSafeExternalUrl,
} from "@/lib/imports/ssrf-guard";
import {
  GeminiUnavailableError,
  generateTeluguDraft,
} from "@/lib/gemini/translator";
import { scrubSentryEvent } from "@/lib/monitoring/sentry-scrub";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { updateAdminProductService } from "@/server/services/admin-service";
import { POST as mediaSignPost } from "@/app/api/admin/media/sign/route";
import { POST as translatePost } from "@/app/api/admin/translate/route";

const OWNER_USER_ID = "e512569c-8073-4ae7-ba43-cab54137a001";
const shouldRunLive = process.env.RUN_LIVE_SUPABASE === "true";

function loadLocalEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (val && !process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadLocalEnv();

describe("Phase 5 — Cloudinary Signed Upload & Transformation Helpers", () => {
  it("validates image/video format and byte limits strictly", () => {
    expect(
      cloudinarySignRequestSchema.safeParse({
        resourceType: "image",
        fileFormat: "svg",
        fileSizeBytes: 1024,
      }).success,
    ).toBe(false);

    expect(
      cloudinarySignRequestSchema.safeParse({
        resourceType: "image",
        fileFormat: "webp",
        fileSizeBytes: 11 * 1024 * 1024,
      }).success,
    ).toBe(false);

    expect(
      cloudinarySignRequestSchema.safeParse({
        resourceType: "video",
        fileFormat: "mp4",
        fileSizeBytes: 10 * 1024 * 1024,
        folder: "srinivas-jewellery/promo",
      }).success,
    ).toBe(true);
  });

  it("signs upload requests without exposing CLOUDINARY_API_SECRET and builds Cloudinary delivery URLs", () => {
    const prevCloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const prevKey = process.env.CLOUDINARY_API_KEY;
    const prevSecret = process.env.CLOUDINARY_API_SECRET;
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = "demo-sjw-cloud";
    process.env.CLOUDINARY_API_KEY = "test-api-key-123";
    process.env.CLOUDINARY_API_SECRET = "super-secret-never-return";

    try {
      const signed = createSignedUploadParams({
        resourceType: "image",
        fileFormat: "webp",
        fileSizeBytes: 250_000,
        folder: "srinivas-jewellery/products",
      });
      expect(signed.signature).toMatch(/^[a-f0-9]{40}$/);
      expect(JSON.stringify(signed)).not.toContain("super-secret-never-return");
      expect(signed.uploadUrl).toBe(
        "https://api.cloudinary.com/v1_1/demo-sjw-cloud/image/upload",
      );

      const displayUrl = buildCloudinaryUrl(
        "https://res.cloudinary.com/demo-sjw-cloud/image/upload/v123/necklaces/a.jpg",
        "display",
      );
      expect(displayUrl).toContain("/image/upload/c_limit,w_1000,f_auto,q_auto:best/");

      const posterUrl = buildCloudinaryVideoPoster(
        "https://res.cloudinary.com/demo-sjw-cloud/video/upload/v123/promos/bridal.mp4",
      );
      expect(posterUrl).toBe(
        "https://res.cloudinary.com/demo-sjw-cloud/video/upload/c_fill,w_1600,f_auto,q_auto:good/v123/promos/bridal.jpg",
      );
    } finally {
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = prevCloud;
      process.env.CLOUDINARY_API_KEY = prevKey;
      process.env.CLOUDINARY_API_SECRET = prevSecret;
    }
  });

  it("blocks unauthenticated POSTs to /api/admin/media/sign and /api/admin/translate", async () => {
    const reqMedia = new Request("http://localhost:3000/api/admin/media/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resourceType: "image",
        fileFormat: "webp",
        fileSizeBytes: 1000,
      }),
    });
    const resMedia = await mediaSignPost(reqMedia);
    expect([401, 403, 503]).toContain(resMedia.status);

    const reqTrans = new Request("http://localhost:3000/api/admin/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titleEn: "Gold Necklace" }),
    });
    const resTrans = await translatePost(reqTrans);
    expect([401, 403, 503]).toContain(resTrans.status);
  });

  it("handles missing GEMINI_API_KEY and deferred GA4/Search Console/Sentry env vars cleanly without crashing", async () => {
    const prevGem = process.env.GEMINI_API_KEY;
    const prevGaProp = process.env.GA_PROPERTY_ID;
    const prevGsc = process.env.NEXT_PUBLIC_GSC_VERIFICATION;
    const prevSentry = process.env.NEXT_PUBLIC_SENTRY_DSN;

    delete process.env.GEMINI_API_KEY;
    delete process.env.GA_PROPERTY_ID;
    delete process.env.NEXT_PUBLIC_GSC_VERIFICATION;
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;

    try {
      await expect(
        generateTeluguDraft({ titleEn: "22K Gold Haram", context: "product" }),
      ).rejects.toThrow(GeminiUnavailableError);

      const gaReport = await getGa4TelemetryReport();
      expect(gaReport.connected).toBe(false);
      expect(gaReport.activeUsers30d).toBe(0);
    } finally {
      if (prevGem) process.env.GEMINI_API_KEY = prevGem;
      if (prevGaProp) process.env.GA_PROPERTY_ID = prevGaProp;
      if (prevGsc) process.env.NEXT_PUBLIC_GSC_VERIFICATION = prevGsc;
      if (prevSentry) process.env.NEXT_PUBLIC_SENTRY_DSN = prevSentry;
    }
  });
});

describe("Phase 5 — SSRF Guard & Authorized External Importer Safety", () => {
  beforeEach(() => {
    delete process.env.AUTHORIZED_IMPORTER_ALLOWLIST;
  });

  it("identifies loopback, RFC1918, link-local, metadata, and IPv6 private addresses", () => {
    expect(isDisallowedIpAddress("127.0.0.1")).toBe(true);
    expect(isDisallowedIpAddress("10.12.0.5")).toBe(true);
    expect(isDisallowedIpAddress("172.16.4.10")).toBe(true);
    expect(isDisallowedIpAddress("192.168.1.55")).toBe(true);
    expect(isDisallowedIpAddress("169.254.169.254")).toBe(true);
    expect(isDisallowedIpAddress("::1")).toBe(true);
    expect(isDisallowedIpAddress("fd00::1")).toBe(true);
    expect(isDisallowedIpAddress("::ffff:127.0.0.1")).toBe(true);
    expect(isDisallowedIpAddress("93.184.216.34")).toBe(false);
  });

  it("rejects HTTP, non-allowlisted hosts, localhost, private DNS IPs, and SSRF redirects", async () => {
    const httpRes = await validateSafeExternalUrl("http://partner.example.com/feed.json", {
      allowlistOverride: ["partner.example.com"],
      resolveHost: async () => [{ address: "93.184.216.34" }],
    });
    expect(httpRes.ok).toBe(false);

    const unlistedRes = await validateSafeExternalUrl("https://evil.example.com/feed.json", {
      allowlistOverride: ["partner.example.com"],
      resolveHost: async () => [{ address: "93.184.216.34" }],
    });
    expect(unlistedRes.ok).toBe(false);

    const privIpRes = await validateSafeExternalUrl("https://partner.example.com/feed.json", {
      allowlistOverride: ["partner.example.com"],
      resolveHost: async () => [{ address: "169.254.169.254" }],
    });
    expect(privIpRes.ok).toBe(false);
    if (!privIpRes.ok) {
      expect(privIpRes.code).toBe("SSRF_PRIVATE_IP_BLOCKED");
    }

    await expect(
      safeFetchAllowlistedResource("https://partner.example.com/feed.json", {
        allowlistOverride: ["partner.example.com"],
        resolveHost: async (host) =>
          host === "partner.example.com"
            ? [{ address: "93.184.216.34" }]
            : [{ address: "127.0.0.1" }],
        fetchImpl: async () =>
          new Response(null, {
            status: 302,
            headers: { location: "https://internal.local/secret" },
          }),
      }),
    ).rejects.toThrow(/SSRF|DOMAIN_NOT_ALLOWLISTED/);
  });

  it("extracts product candidates from authorized HTML JSON-LD without ingesting price/offers", () => {
    const html = `
      <html><head>
        <script type="application/ld+json">
          {
            "@type": "Product",
            "name": "Bridal Nakshi Temple Vanki",
            "sku": "EXT-VNK-01",
            "description": "22K handcrafted armlet.",
            "material": "gold",
            "category": "vanki",
            "offers": { "price": "245000", "priceCurrency": "INR" }
          }
        </script>
      </head></html>
    `;
    const candidates = extractAuthorizedProductsFromHtml(
      html,
      "https://partner.example.com/vanki",
    );
    expect(candidates).toHaveLength(1);
    expect(candidates[0]?.sku).toBe("EXT-VNK-01");
    expect(JSON.stringify(candidates[0])).not.toContain("245000");
  });
});

describe("Phase 5 — Spreadsheet Parser, GA4 Telemetry Sanitization & Sentry PII Scrubbing", () => {
  it("parses CSV headers cleanly and rejects price columns", () => {
    const csv = [
      "SKU,Title En,Material Slug,Category Slug,Price",
      "TEST-SKU-1,Gold Necklace,gold,necklaces,99000",
      "TEST-SKU-2,Silver Anklet,silver,anklets,",
    ].join("\n");

    const rows = parseCsvImportRows(csv);
    expect(rows).toHaveLength(2);

    const priceRow = validateNormalizedImportRow(rows[0]!);
    expect(priceRow.ok).toBe(false);
    if (!priceRow.ok) {
      expect(priceRow.message).toContain("Price values");
    }

    const freeRow = validateNormalizedImportRow(rows[1]!);
    expect(freeRow.ok).toBe(true);
    if (freeRow.ok) {
      expect(freeRow.data.slug).toBe("silver-anklet");
    }
  });

  it("enforces standardized 8 GA4 event names, zero-PII/price sanitization, and safe Sentry scrubbing", async () => {
    expect(STANDARD_GA4_EVENT_NAMES).toEqual([
      "page_view",
      "view_item",
      "view_category",
      "view_collection",
      "search",
      "add_to_wishlist",
      "whatsapp_click",
      "language_switch",
    ]);

    const cleanGa = sanitizeGa4Params({
      search_term: "Contact owner@example.com or 9876543210 gold bangle",
      price: 150000,
      email: "user@test.com",
      locale: "en",
    });
    expect(cleanGa.price).toBeUndefined();
    expect(cleanGa.email).toBeUndefined();
    expect(String(cleanGa.search_term)).not.toContain("owner@example.com");
    expect(String(cleanGa.search_term)).not.toContain("9876543210");

    const ga4Status = await getGa4TelemetryReport();
    expect(typeof ga4Status.connected).toBe("boolean");
    if (!ga4Status.connected) {
      expect(ga4Status.activeUsers30d).toBe(0);
    }

    const scrubbed = scrubSentryEvent({
      message:
        "Auth failed postgres://user:pass@host:5432/db Bearer secretToken123 owner@example.com",
      user: { id: "u1", email: "owner@example.com", ip_address: "1.2.3.4" },
      request: {
        headers: {
          authorization: "Bearer secret",
          cookie: "sb=123",
          "user-agent": "Vitest",
        },
      },
      extra: { apiSecret: "xyz", safeNote: "ok" },
    });
    expect(scrubbed.message).not.toContain("pass@host");
    expect(scrubbed.message).not.toContain("secretToken123");
    expect(scrubbed.message).not.toContain("owner@example.com");
    expect(scrubbed.user?.email).toBeUndefined();
    expect(scrubbed.user?.ip_address).toBeUndefined();
    expect(scrubbed.request?.headers?.authorization).toBe("[REDACTED]");
    expect(scrubbed.request?.headers?.cookie).toBe("[REDACTED]");
    expect(scrubbed.extra?.apiSecret).toBe("[REDACTED]");
    expect(scrubbed.extra?.safeNote).toBe("ok");
  });
});

describe.runIf(shouldRunLive)(
  "Phase 5 LIVE — Atomic Transaction 0010 & Draft-Only CSV Import Staging",
  () => {
    const createdProductIds: string[] = [];
    const createdImportJobIds: string[] = [];
    const createdAiMediaIds: string[] = [];
    let existingSampleProductId = "";
    let existingSampleTitle = "";

    afterAll(async () => {
      const admin = createSupabaseAdminClient();
      for (const pid of createdProductIds) {
        await admin.from("products").delete().eq("id", pid);
      }
      for (const jid of createdImportJobIds) {
        await admin.from("import_jobs").delete().eq("id", jid);
      }
      for (const mid of createdAiMediaIds) {
        await admin.from("media_library").delete().eq("id", mid);
      }
    });

    it("rolls back the entire product mutation when migration 0010 rejects AI-generated product media", async () => {
      const admin = createSupabaseAdminClient();
      const { data: prod } = await admin
        .from("products")
        .select("id")
        .eq("is_archived", false)
        .limit(1)
        .single();
      expect(prod?.id).toBeTruthy();
      existingSampleProductId = String(prod!.id);

      const { data: enTrans } = await admin
        .from("product_translations")
        .select("title")
        .eq("product_id", existingSampleProductId)
        .eq("locale", "en")
        .single();
      existingSampleTitle = String(enTrans!.title);

      const { data: aiMedia, error: mediaErr } = await admin
        .from("media_library")
        .insert({
          cloudinary_public_id: `test/ai-rollback-${Date.now()}`,
          secure_url: "https://res.cloudinary.com/demo/image/upload/v1/ai-rollback.webp",
          resource_type: "image",
          file_format: "webp",
          width: 800,
          height: 800,
          file_size_bytes: 10000,
          is_ai_generated: true,
        })
        .select("id")
        .single();
      expect(mediaErr).toBeNull();
      createdAiMediaIds.push(String(aiMedia!.id));

      await expect(
        updateAdminProductService(OWNER_USER_ID, existingSampleProductId, {
          translations: {
            en: { title: "SHOULD ROLL BACK ATOMICALLY" },
          },
          media: [
            {
              mediaId: String(aiMedia!.id),
              mediaRole: "image",
              isPrimary: true,
              sortOrder: 1,
            },
          ],
        }),
      ).rejects.toThrow(/AI-generated assets/i);

      const { data: afterTrans } = await admin
        .from("product_translations")
        .select("title")
        .eq("product_id", existingSampleProductId)
        .eq("locale", "en")
        .single();
      expect(afterTrans?.title).toBe(existingSampleTitle);
    }, 25_000);

    it("stages valid CSV rows as Draft only, skips duplicate SKUs, rejects price rows, and cleans up cleanly", async () => {
      const admin = createSupabaseAdminClient();
      const { data: existingProd } = await admin
        .from("products")
        .select("sku")
        .limit(1)
        .single();
      const dupSku = String(existingProd!.sku);
      const uniqueSuffix = Date.now();
      const newSku = `TMP-CSV-${uniqueSuffix}`;

      const result = await runBulkImportJob({
        actorId: OWNER_USER_ID,
        sourceType: "csv_excel",
        sourceIdentifier: `phase5-test-${uniqueSuffix}.csv`,
        permissionVerified: true,
        rows: [
          {
            sku: dupSku,
            slug: `dup-${uniqueSuffix}`,
            material_slug: "gold",
            category_slug: "necklaces",
            title_en: "Duplicate SKU Row",
          },
          {
            sku: `PRICE-ROW-${uniqueSuffix}`,
            slug: `price-${uniqueSuffix}`,
            material_slug: "gold",
            category_slug: "necklaces",
            title_en: "Forbidden Price Row",
            price: "12000",
          },
          {
            sku: newSku,
            slug: `tmp-phase5-draft-${uniqueSuffix}`,
            material_slug: "gold",
            category_slug: "necklaces",
            purity_code: "22K",
            weight_grams: "14.25",
            title_en: "Phase 5 CSV Draft Necklace",
            title_te: "ఫేజ్ 5 డ్రాఫ్ట్ నెక్లెస్",
          },
        ],
      });

      createdImportJobIds.push(result.jobId);
      createdProductIds.push(...result.importedProductIds);

      expect(result.status).toBe("completed_with_errors");
      expect(result.importedDrafts).toBe(1);
      expect(result.skippedDuplicates).toBe(1);
      expect(result.failedRows).toBe(1);

      const stagedId = result.importedProductIds[0]!;
      const { data: stagedRow } = await admin
        .from("products")
        .select("status, source_reference, import_job_id")
        .eq("id", stagedId)
        .single();
      expect(stagedRow?.status).toBe("draft");
      expect(stagedRow?.import_job_id).toBe(result.jobId);

      const { data: teRow } = await admin
        .from("product_translations")
        .select("is_approved")
        .eq("product_id", stagedId)
        .eq("locale", "te")
        .single();
      expect(teRow?.is_approved).toBe(false);
    });
  },
);
