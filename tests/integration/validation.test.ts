import { describe, expect, it } from "vitest";
import {
  hasForbiddenPriceParam,
  publicProductsQuerySchema,
  publicSearchQuerySchema,
} from "@/lib/validation/catalogue";
import {
  adminCreateProductSchema,
  adminMetalRateCreateSchema,
} from "@/lib/validation/admin";

describe("Phase 3 Zod Validation Contracts", () => {
  it("validates public product query defaults (limit 24) and rejects invalid/oversized UUID batches", () => {
    const ok = publicProductsQuerySchema.safeParse({});
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.limit).toBe(24);
      expect(ok.data.page).toBe(1);
      expect(ok.data.locale).toBe("en");
      expect(ok.data.sort).toBe("newest");
    }

    const badUuid = publicProductsQuerySchema.safeParse({
      ids: "not-a-uuid,1234",
    });
    expect(badUuid.success).toBe(false);

    const fiftyOneUuids = Array.from(
      { length: 51 },
      (_, i) => `80000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
    ).join(",");
    const tooMany = publicProductsQuerySchema.safeParse({ ids: fiftyOneUuids });
    expect(tooMany.success).toBe(false);
  });

  it("rejects forbidden price query or price sort parameters", () => {
    expect(hasForbiddenPriceParam(new URLSearchParams("minPrice=5000"))).toBe(true);
    expect(hasForbiddenPriceParam(new URLSearchParams("sort=price_asc"))).toBe(true);
    expect(hasForbiddenPriceParam(new URLSearchParams("material=gold&sort=newest"))).toBe(false);
  });

  it("requires non-empty bounded search term", () => {
    expect(publicSearchQuerySchema.safeParse({ q: "" }).success).toBe(false);
    expect(publicSearchQuerySchema.safeParse({ q: "haram" }).success).toBe(true);
  });

  it("enforces max 5 images, max 1 non-primary video, and positive metal rates", () => {
    const baseProduct = {
      sku: "SJW-GLD-999",
      slug: "test-temple-haram",
      materialId: "20000000-0000-4000-8000-000000000001",
      categoryId: "30000000-0000-4000-8000-000000000001",
      translations: { en: { title: "Test Gold Haram" } },
    };

    const sixImages = Array.from({ length: 6 }, (_, idx) => ({
      mediaId: `10000000-0000-4000-8000-00000000000${idx + 1}`,
      mediaRole: "image" as const,
      isPrimary: idx === 0,
      sortOrder: idx,
    }));

    expect(
      adminCreateProductSchema.safeParse({ ...baseProduct, media: sixImages }).success,
    ).toBe(false);

    expect(
      adminCreateProductSchema.safeParse({
        ...baseProduct,
        media: [
          {
            mediaId: "10000000-0000-4000-8000-000000000002",
            mediaRole: "image",
            isPrimary: true,
            sortOrder: 0,
          },
          {
            mediaId: "10000000-0000-4000-8000-000000000003",
            mediaRole: "video",
            isPrimary: true,
            sortOrder: 1,
          },
        ],
      }).success,
    ).toBe(false);

    expect(
      adminMetalRateCreateSchema.safeParse({
        metalType: "gold_22k",
        rateInr: 0,
      }).success,
    ).toBe(false);

    expect(
      adminMetalRateCreateSchema.safeParse({
        metalType: "gold_22k",
        rateInr: 7250,
      }).success,
    ).toBe(true);
  });
});
