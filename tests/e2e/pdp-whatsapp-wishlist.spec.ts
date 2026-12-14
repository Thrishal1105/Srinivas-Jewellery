import { expect, test } from "@playwright/test";

test.describe("PDP, Hidden Prices, WhatsApp & LocalStorage Wishlist", () => {
  test("displays PDP specs without prices, opens zoom, and builds valid WhatsApp URL", async ({
    page,
  }) => {
    await page.goto("/en/product/lakshmi-temple-gold-haram");

    await expect(page.getByTestId("price-on-enquiry-box")).toContainText(
      "Price on Enquiry",
    );
    await expect(page.getByText("SKU: SJW-GLD-001")).toBeVisible();

    // Empty optional specification ("Stone Detail") must stay hidden
    await expect(page.getByText("Stone Detail")).toHaveCount(0);

    // Check WhatsApp enquiry URL content
    const waHref = await page
      .getByTestId("pdp-whatsapp-enquiry")
      .getAttribute("href");
    expect(waHref).toBeTruthy();
    const decoded = decodeURIComponent(waHref ?? "");
    expect(decoded).toContain("Product: Lakshmi Temple Nakshi Gold Haram");
    expect(decoded).toContain("SKU: SJW-GLD-001");
    expect(decoded).toContain("/en/product/lakshmi-temple-gold-haram");

    // Open and close zoom modal
    await page.getByTestId("pdp-zoom-button").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("persists wishlist across reload and reconciles unavailable IDs", async ({
    page,
  }) => {
    await page.goto("/en/product/lakshmi-temple-gold-haram");
    await page.getByTestId("pdp-wishlist-button").click();
    await expect(page.getByTestId("wishlist-badge-count")).toHaveText("1");

    await page.reload();
    await expect(page.getByTestId("wishlist-badge-count")).toHaveText("1");

    // Inject an archived/missing ID into localStorage to verify safe reconciliation
    await page.evaluate(() => {
      const existing = JSON.parse(
        window.localStorage.getItem("sjw_wishlist_v1") || "[]",
      );
      existing.push({
        productId: "archived-missing-id",
        slug: "missing",
        addedAt: "2026-12-14T00:00:00Z",
      });
      window.localStorage.setItem("sjw_wishlist_v1", JSON.stringify(existing));
    });

    await page.goto("/en/wishlist");
    await expect(page.getByText("Lakshmi Temple Nakshi Gold Haram")).toBeVisible();
    await expect(page.getByTestId("wishlist-unavailable-item")).toBeVisible();
  });

  test("shows localized fallback banner on /te when Telugu translation is pending", async ({
    page,
  }) => {
    await page.goto("/te/product/pt950-solitaire-crest-ring");
    await expect(page.getByTestId("telugu-fallback-banner")).toBeVisible();
  });
});
