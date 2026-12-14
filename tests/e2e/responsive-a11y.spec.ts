import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-375", width: 375, height: 812 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1440", width: 1440, height: 900 },
];

const TEST_ROUTES = [
  "/en",
  "/te",
  "/en/jewellery",
  "/en/product/lakshmi-temple-gold-haram",
  "/en/about",
  "/en/contact",
  "/en/wishlist",
];

test.describe("Responsive Overflow & WCAG 2.2 AA Accessibility", () => {
  for (const vp of VIEWPORTS) {
    test(`has zero horizontal overflow at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of TEST_ROUTES) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth,
        );
        expect(overflow, `Overflow detected on ${route} at ${vp.name}`).toBe(
          false,
        );
      }
    });
  }

  test("passes axe-core accessibility audit with zero critical/serious issues", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const route of ["/en", "/te", "/en/jewellery", "/en/product/lakshmi-temple-gold-haram"]) {
      await page.goto(route);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      const severe = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious",
      );
      expect(
        severe,
        `Accessibility violations on ${route}: ${JSON.stringify(severe, null, 2)}`,
      ).toEqual([]);
    }
  });
});
