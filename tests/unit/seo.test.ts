import { afterEach, describe, expect, it } from "vitest";
import {
  getPublicRobotsMeta,
  getSiteUrl,
  isPublicIndexingEnabled,
} from "@/lib/seo";
import { parseCatalogueSearchParams } from "@/features/catalogue/search-params";

describe("SEO & pre-production indexing safeguards", () => {
  const originalIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING;
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    process.env.NEXT_PUBLIC_ALLOW_INDEXING = originalIndexing;
    process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
  });

  it("defaults to noindex when NEXT_PUBLIC_ALLOW_INDEXING is not true", () => {
    delete process.env.NEXT_PUBLIC_ALLOW_INDEXING;
    expect(isPublicIndexingEnabled()).toBe(false);
    expect(getPublicRobotsMeta()).toEqual({ index: false, follow: false });

    process.env.NEXT_PUBLIC_ALLOW_INDEXING = "true";
    expect(isPublicIndexingEnabled()).toBe(true);
    expect(getPublicRobotsMeta()).toEqual({ index: true, follow: true });
    expect(getPublicRobotsMeta(true)).toEqual({ index: false, follow: false });
  });

  it("validates NEXT_PUBLIC_SITE_URL and falls back safely", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://srinivasajewellery.in";
    expect(getSiteUrl().origin).toBe("https://srinivasajewellery.in");

    process.env.NEXT_PUBLIC_SITE_URL = "not-a-valid-url";
    expect(getSiteUrl().origin).toBe("http://localhost:3000");
  });

  it("parses catalogue searchParams deterministically", () => {
    const parsed = parseCatalogueSearchParams({
      q: "haram",
      material: "gold",
      sort: "name_asc",
      availability: "made_to_order",
    });
    expect(parsed.q).toBe("haram");
    expect(parsed.material).toBe("gold");
    expect(parsed.sort).toBe("name_asc");
    expect(parsed.availability).toBe("made_to_order");
  });
});
