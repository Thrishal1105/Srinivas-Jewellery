import { expect, test } from "@playwright/test";

test.describe("Homepage Sections & Metal Rates Bar Policy", () => {
  test("displays metal rates announcement bar ONLY on homepage", async ({
    page,
  }) => {
    await page.goto("/en");
    const rateBar = page.getByTestId("metal-rates-announcement-bar");
    await expect(rateBar).toBeVisible();
    await expect(rateBar).toContainText("22K Gold");
    await expect(rateBar).toContainText("24K Gold");
    await expect(rateBar).toContainText("Silver");
    await expect(page.getByTestId("floating-whatsapp-button")).toBeVisible();

    // Verify metal rates bar is NOT shown on interior pages
    await page.goto("/en/jewellery");
    await expect(page.getByTestId("metal-rates-announcement-bar")).toHaveCount(0);

    await page.goto("/en/about");
    await expect(page.getByTestId("metal-rates-announcement-bar")).toHaveCount(0);
  });

  test("renders core homepage sections in English and Telugu", async ({
    page,
  }) => {
    await page.goto("/en");
    await expect(page.getByText("Shop by Jewellery Type")).toBeVisible();
    await expect(page.getByText("Shop by Category")).toBeVisible();
    await expect(page.getByText("Featured Collections")).toBeVisible();
    await expect(page.getByText("Visit Our Wanaparthy Showroom")).toBeVisible();

    await page.goto("/te");
    await expect(page.getByText("లోహం ప్రకారం ఆభరణాలు")).toBeVisible();
    await expect(page.getByText("మా వనపర్తి షోరూమ్‌ను సందర్శించండి")).toBeVisible();
  });
});
