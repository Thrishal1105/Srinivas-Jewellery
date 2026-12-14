import { describe, expect, it } from "vitest";
import {
  getLocalizedValue,
  getProductsByIds,
  queryCatalogue,
} from "@/features/catalogue/query";
import { SAMPLE_PRODUCTS } from "@/features/catalogue/sample-data";

describe("Catalogue query & data constraints", () => {
  it("never contains price fields on any sample product", () => {
    for (const product of SAMPLE_PRODUCTS) {
      const serialized = JSON.stringify(product).toLowerCase();
      expect(serialized).not.toContain('"price"');
      expect(serialized).not.toContain('"mrp"');
    }
  });

  it("filters by material, purity, weight range, occasion, and availability", () => {
    const res = queryCatalogue({
      locale: "en",
      material: "gold",
      purity: "22K",
      weightMin: 30,
      weightMax: 60,
      occasion: "bridal",
      availability: "in_stock",
    });

    expect(res.total).toBeGreaterThan(0);
    for (const item of res.items) {
      expect(item.materialSlug).toBe("gold");
      expect(item.purityCode).toBe("22K");
      expect(item.weightGrams).toBeGreaterThanOrEqual(30);
      expect(item.weightGrams).toBeLessThanOrEqual(60);
      expect(item.occasion).toBe("bridal");
      expect(item.availabilityStatus).toBe("in_stock");
    }
  });

  it("searches across SKU, English/Telugu titles, material, and category", () => {
    const bySku = queryCatalogue({ locale: "en", q: "SJW-PLT-001" });
    expect(bySku.items).toHaveLength(1);
    expect(bySku.items[0]?.slug).toBe("pt950-italian-box-chain");

    const byTelugu = queryCatalogue({ locale: "te", q: "మయూరి" });
    expect(byTelugu.items.some((p) => p.sku === "SJW-GLD-011")).toBe(true);
  });

  it("supports stable pagination and Load More slicing without duplicates", () => {
    const page1 = queryCatalogue({ locale: "en", page: 1, limit: 12 });
    const page2 = queryCatalogue({ locale: "en", page: 2, limit: 12 });
    const ids1 = new Set(page1.items.map((p) => p.id));
    for (const item of page2.items) {
      expect(ids1.has(item.id)).toBe(false);
    }
    expect(page1.hasMore).toBe(true);
  });

  it("falls back cleanly to English when Telugu translation is missing", () => {
    const res = getLocalizedValue({ en: "English Title", te: null }, "te");
    expect(res.value).toBe("English Title");
    expect(res.isFallback).toBe(true);
  });

  it("reconciles published vs missing wishlist IDs safely", () => {
    const { found, missingIds } = getProductsByIds(["prod-001", "nonexistent-id"]);
    expect(found).toHaveLength(1);
    expect(missingIds).toEqual(["nonexistent-id"]);
  });
});
