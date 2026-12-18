import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROUTE_SLUGS = [
  "",
  "/jewellery",
  "/jewellery/gold",
  "/category/necklaces",
  "/collections",
  "/collections/bridal",
  "/product/lakshmi-temple-gold-haram",
  "/search",
  "/wishlist",
  "/about",
  "/services",
  "/contact",
  "/privacy-policy",
  "/terms",
];

const EXTRA_BREAKPOINTS = [
  { name: "small-mobile-320", width: 320, height: 640 },
  { name: "laptop-1024", width: 1024, height: 768 },
];

test.describe("Phase 6 Comprehensive Functional, SEO, Keyboard & Responsive QA", () => {
  test("verifies all 28 bilingual public routes return HTTP 200 with valid locale & zero console errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    for (const locale of ["en", "te"] as const) {
      for (const suffix of ROUTE_SLUGS) {
        const route = `/${locale}${suffix}`;
        const res = await page.goto(route);
        expect(res?.status(), `Unexpected HTTP status on ${route}`).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        await expect(page.locator("h1").first()).toBeVisible();
      }
    }

    expect(consoleErrors).toEqual([]);
  });

  test("verifies HTTP 404 on unknown slugs and unauthorized preview routes plus sitemap & robots hygiene", async ({
    request,
    page,
  }) => {
    const missingRes = await request.get("/en/product/nonexistent-phase6-item");
    expect(missingRes.status()).toBe(404);

    const directPreviewRes = await request.get(
      "/en/preview/lakshmi-temple-gold-haram",
    );
    expect(directPreviewRes.status()).toBe(404);
    expect(directPreviewRes.headers()["x-robots-tag"]).toContain("noindex");
    expect(directPreviewRes.headers()["cache-control"]).toContain("no-store");

    const legacyPreviewRes = await request.get(
      "/en/product/lakshmi-temple-gold-haram?preview=1",
    );
    expect(legacyPreviewRes.status()).toBe(404);
    expect(legacyPreviewRes.headers()["x-robots-tag"]).toContain("noindex");

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsTxt = await robotsRes.text();
    expect(robotsTxt).toContain("Disallow: /admin");
    expect(robotsTxt).toContain("Disallow: /api/");

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("/en/product/lakshmi-temple-gold-haram");
    expect(sitemapXml).not.toContain("/admin");
    expect(sitemapXml).not.toContain("/preview");
    expect(sitemapXml).not.toContain("/wishlist");

    // Pre-production indexing guard remains active
    await page.goto("/en");
    const robotsMeta = await page
      .locator('meta[name="robots"]')
      .getAttribute("content");
    expect(robotsMeta).toContain("noindex");
  });

  test("has zero horizontal overflow at 320px and 1024px and passes keyboard + axe checks", async ({
    page,
  }) => {
    for (const vp of EXTRA_BREAKPOINTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of [
        "/en",
        "/te",
        "/en/jewellery",
        "/en/product/lakshmi-temple-gold-haram",
        "/en/contact",
      ]) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth,
        );
        expect(overflow, `Overflow on ${route} at ${vp.name}`).toBe(false);
      }
    }

    // Keyboard navigation on desktop mega menu + PDP zoom lightbox Escape
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en/product/lakshmi-temple-gold-haram");
    const zoomBtn = page.getByTestId("pdp-zoom-button");
    await zoomBtn.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    // Extended axe-core coverage across key interior routes
    for (const route of [
      "/te/jewellery",
      "/en/collections",
      "/en/contact",
      "/en/wishlist",
    ]) {
      await page.goto(route);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      const severe = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious",
      );
      expect(severe, `Axe violations on ${route}`).toEqual([]);
    }
  });
});
