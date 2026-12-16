import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { GET as getProducts } from "@/app/api/products/route";
import { GET as getProductBySlug } from "@/app/api/products/[slug]/route";
import { GET as searchProducts } from "@/app/api/search/route";
import { GET as getCategories } from "@/app/api/categories/route";
import { GET as getCollections } from "@/app/api/collections/route";
import { GET as getMetalRates } from "@/app/api/metal-rates/route";

describe("Public Route Handlers (Zero-Price & Pagination)", () => {
  beforeAll(() => {
    process.env.USE_SAMPLE_FIXTURES = "true";
  });

  it("paginates GET /api/products cleanly at default limit 24 without price exposure", async () => {
    const res1 = await getProducts(
      new Request("http://localhost:3000/api/products?locale=en&page=1"),
    );
    expect(res1.status).toBe(200);
    const body1 = await res1.json();
    expect(body1.items).toHaveLength(24);
    expect(body1.pagination.total).toBe(31);
    expect(body1.pagination.hasMore).toBe(true);

    const serialized = JSON.stringify(body1).toLowerCase();
    expect(serialized).not.toContain('"price"');
    expect(serialized).not.toContain('"mrp"');
    expect(serialized).not.toContain('"offers"');

    const res2 = await getProducts(
      new Request("http://localhost:3000/api/products?locale=en&page=2"),
    );
    const body2 = await res2.json();
    expect(body2.items).toHaveLength(7);
    expect(body2.pagination.hasMore).toBe(false);
  });

  it("rejects forbidden price parameters and invalid batch UUIDs with HTTP 400", async () => {
    const priceRes = await getProducts(
      new Request("http://localhost:3000/api/products?sort=price_asc"),
    );
    expect(priceRes.status).toBe(400);

    const invalidUuidRes = await getProducts(
      new Request("http://localhost:3000/api/products?ids=bad-uuid"),
    );
    expect(invalidUuidRes.status).toBe(400);
  });

  it("serves GET /api/search, /api/products/[slug], categories, collections, and metal-rates", async () => {
    const searchRes = await searchProducts(
      new Request("http://localhost:3000/api/search?q=SJW-PLT-001"),
    );
    expect(searchRes.status).toBe(200);
    const searchBody = await searchRes.json();
    expect(searchBody.items).toHaveLength(1);
    expect(searchBody.items[0].sku).toBe("SJW-PLT-001");

    const okSlug = await getProductBySlug(
      new Request("http://localhost:3000/api/products/lakshmi-temple-gold-haram"),
      { params: Promise.resolve({ slug: "lakshmi-temple-gold-haram" }) },
    );
    expect(okSlug.status).toBe(200);

    const missSlug = await getProductBySlug(
      new Request("http://localhost:3000/api/products/missing-slug-xyz"),
      { params: Promise.resolve({ slug: "missing-slug-xyz" }) },
    );
    expect(missSlug.status).toBe(404);

    const catsRes = await getCategories();
    expect(catsRes.status).toBe(200);
    const colsRes = await getCollections();
    expect(colsRes.status).toBe(200);
    const ratesRes = await getMetalRates();
    expect(ratesRes.status).toBe(200);
    const ratesBody = await ratesRes.json();
    expect(ratesBody.items).toHaveLength(3);
  });
});
