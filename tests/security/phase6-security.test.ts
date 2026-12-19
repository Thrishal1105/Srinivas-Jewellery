// @vitest-environment node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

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

import { createAdminMediaService } from "@/server/services/admin-cms-service";
import { parseXlsxImportRows, validateNormalizedImportRow } from "@/lib/imports/parser";
import { safeFetchAllowlistedResource, validateSafeExternalUrl } from "@/lib/imports/ssrf-guard";
import {
  checkDistributedRateLimit,
  checkSlidingWindowRateLimit,
} from "@/lib/rate-limit";
import { buildProductJsonLd } from "@/lib/seo-schema";
import { adminMediaCreateSchema } from "@/lib/validation/admin";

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

describe("Phase 6 Security Hardening — Media Ownership, SSRF, Parsing, XSS & Rate Limits", () => {
  it("enforces Cloudinary cloud-name ownership, byte caps, and allowed formats", async () => {
    expect(
      adminMediaCreateSchema.safeParse({
        cloudinaryPublicId: "srinivas-jewellery/dev/products/bad-svg",
        secureUrl: "https://res.cloudinary.com/demo/image/upload/v1/bad.svg",
        resourceType: "image",
        fileFormat: "svg",
        width: 500,
        height: 500,
        fileSizeBytes: 1000,
      }).success,
    ).toBe(false);

    expect(
      adminMediaCreateSchema.safeParse({
        cloudinaryPublicId: "srinivas-jewellery/dev/products/huge-vid",
        secureUrl: "https://res.cloudinary.com/demo/video/upload/v1/huge.mp4",
        resourceType: "video",
        fileFormat: "mp4",
        width: 1280,
        height: 720,
        fileSizeBytes: 60_000_000,
      }).success,
    ).toBe(false);

    expect(
      adminMediaCreateSchema.safeParse({
        cloudinaryPublicId: "srinivas-jewellery/dev/products/mismatch-img",
        secureUrl: "https://res.cloudinary.com/demo/image/upload/v1/clip.mp4",
        resourceType: "image",
        fileFormat: "mp4",
        width: 800,
        height: 800,
        fileSizeBytes: 1000,
      }).success,
    ).toBe(false);

    expect(
      adminMediaCreateSchema.safeParse({
        cloudinaryPublicId: "srinivas-jewellery/dev/products/oversized-img",
        secureUrl: "https://res.cloudinary.com/demo/image/upload/v1/big.webp",
        resourceType: "image",
        fileFormat: "webp",
        width: 1000,
        height: 1000,
        fileSizeBytes: 11 * 1024 * 1024,
      }).success,
    ).toBe(false);

    const prevCloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = "trusted-owner-cloud";
    try {
      await expect(
        createAdminMediaService(OWNER_USER_ID, {
          cloudinaryPublicId: "srinivas-jewellery/dev/products/foreign",
          secureUrl: "https://res.cloudinary.com/foreign-cloud/image/upload/v1/pic.webp",
          resourceType: "image",
          fileFormat: "webp",
          width: 800,
          height: 800,
          fileSizeBytes: 10_000,
          usagePermission: "owner_verified",
          isAiGenerated: false,
        }),
      ).rejects.toThrow(/CLOUDINARY_OWNERSHIP_MISMATCH/);
    } finally {
      if (prevCloud) process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = prevCloud;
      else delete process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    }
  });

  it("blocks TOCTOU DNS rebinding, oversized responses, and corrupted XLSX payloads", async () => {
    let lookupCount = 0;
    await expect(
      safeFetchAllowlistedResource("https://partner.example.com/feed.json", {
        allowlistOverride: ["partner.example.com"],
        resolveHost: async () => {
          lookupCount += 1;
          // 1st lookup public, redirect/re-resolution returns metadata IP (DNS rebinding attack)
          return lookupCount === 1
            ? [{ address: "93.184.216.34" }]
            : [{ address: "169.254.169.254" }];
        },
        fetchImpl: async () =>
          new Response(null, {
            status: 302,
            headers: { location: "https://partner.example.com/rebound" },
          }),
      }),
    ).rejects.toThrow(/SSRF_PRIVATE_IP_BLOCKED/);

    const embeddedCreds = await validateSafeExternalUrl(
      "https://user:pass@partner.example.com/feed.json",
      {
        allowlistOverride: ["partner.example.com"],
        resolveHost: async () => [{ address: "93.184.216.34" }],
      },
    );
    expect(embeddedCreds.ok).toBe(false);

    await expect(
      parseXlsxImportRows(Buffer.from("not-a-valid-xlsx-zip")),
    ).rejects.toThrow();

    await expect(
      parseXlsxImportRows(Buffer.alloc(5 * 1024 * 1024 + 10)),
    ).rejects.toThrow(/FILE_SIZE_INVALID/);

    const xssCheck = validateNormalizedImportRow({
      sku: "TMP-SEC-1",
      material_slug: "gold",
      category_slug: "necklaces",
      title_en: "<script>alert(1)</script> Gold Necklace",
      price: "55000",
    });
    expect(xssCheck.ok).toBe(false);
  });

  it("prevents XSS breakouts in JSON-LD and triggers 429-compatible rate limiting cleanly", () => {
    const ld = buildProductJsonLd(
      {
        id: "00000000-0000-4000-8000-000000000001",
        sku: "SEC-XSS-1",
        slug: "sec-xss-1",
        title: { en: "Haram </script><script>alert(1)</script>", te: null },
        description: { en: "Test craft", te: null },
        materialSlug: "gold",
        categorySlug: "necklaces",
        collectionSlugs: [],
        occasion: "bridal",
        purityCode: "22K",
        weightGrams: 10,
        availabilityStatus: "in_stock",
        specifications: [],
        media: [],
        isFeatured: false,
        isBestseller: false,
        status: "published",
        isArchived: false,
        isTranslationApproved: false,
        isSampleData: false,
        publishedAt: new Date().toISOString(),
      },
      "en",
      "Gold",
    );
    expect(ld.name).toContain("</script>");
    expect((ld as Record<string, unknown>).offers).toBeUndefined();

    const rlKey = `sec-test-${crypto.randomUUID()}`;
    expect(checkSlidingWindowRateLimit({ key: rlKey, limit: 2, windowMs: 60_000 }).allowed).toBe(true);
    expect(checkSlidingWindowRateLimit({ key: rlKey, limit: 2, windowMs: 60_000 }).allowed).toBe(true);
    const blocked = checkSlidingWindowRateLimit({ key: rlKey, limit: 2, windowMs: 60_000 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });

  it("supports distributed Upstash Redis rate limiting with safe in-memory fallback", async () => {
    const fallbackKey = `dist-fb-${crypto.randomUUID()}`;
    const fb1 = await checkDistributedRateLimit({
      key: fallbackKey,
      limit: 1,
      windowMs: 60_000,
    });
    const fb2 = await checkDistributedRateLimit({
      key: fallbackKey,
      limit: 1,
      windowMs: 60_000,
    });
    expect(fb1.allowed).toBe(true);
    expect(fb2.allowed).toBe(false);

    const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
    const prevTok = process.env.UPSTASH_REDIS_REST_TOKEN;
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([{ result: 0 }, { result: 1 }, { result: 1 }, { result: 1 }]),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([{ result: 0 }, { result: 2 }, { result: 1 }, { result: 1 }]),
          { status: 200 },
        ),
      );
    process.env.UPSTASH_REDIS_REST_URL = "https://mock-upstash.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";
    try {
      const okRes = await checkDistributedRateLimit({
        key: "upstash-check",
        limit: 2,
        windowMs: 60_000,
      });
      const blockedRes = await checkDistributedRateLimit({
        key: "upstash-check",
        limit: 2,
        windowMs: 60_000,
      });
      expect(okRes.allowed).toBe(true);
      expect(blockedRes.allowed).toBe(false);
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    } finally {
      fetchSpy.mockRestore();
      if (prevUrl) process.env.UPSTASH_REDIS_REST_URL = prevUrl;
      else delete process.env.UPSTASH_REDIS_REST_URL;
      if (prevTok) process.env.UPSTASH_REDIS_REST_TOKEN = prevTok;
      else delete process.env.UPSTASH_REDIS_REST_TOKEN;
    }
  });
});

describe.runIf(shouldRunLive)(
  "Phase 6 LIVE Security — PostgreSQL RPC Privilege Isolation",
  () => {
    it("blocks anon and authenticated roles from executing SECURITY DEFINER fn_admin_save_product directly", async () => {
      const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
      const anonClient = createClient(supaUrl, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const { error } = await anonClient.rpc("fn_admin_save_product", {
        p_actor_id: OWNER_USER_ID,
        p_product_id: null,
        p_payload: { sku: "BYPASS-01", slug: "bypass-01" },
      });
      expect(error).not.toBeNull();
      expect(error?.code).toBe("42501");
    });
  },
);
