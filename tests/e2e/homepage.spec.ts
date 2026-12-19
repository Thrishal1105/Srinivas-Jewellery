import { expect, test } from "@playwright/test";

test.describe("Homepage Sections & Metal Rates Bar Policy", () => {
  test("displays metal rates announcement bar ONLY on homepage", async ({
    page,
  }) => {
    await page.goto("/en");
    const rateBar = page.getByTestId("metal-rates-announcement-bar");
    await expect(rateBar).toBeVisible();
    await expect(rateBar).toContainText("22K (916) Gold");
    await expect(rateBar).toContainText("24K Gold");
    await expect(rateBar).toContainText("Silver");
    await expect(page.locator("header")).toContainText("Srinivas Jewellery & Works");
    await expect(page.locator("body")).not.toContainText("Srinivasa Jewellery & Works");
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
    await expect(page.getByRole("link", { name: "Open in Google Maps" })).toBeVisible();
    await expect(
      page.getByText(
        "Interactive Google Maps view will appear here once a valid Google Maps embed URL is saved in Business Settings.",
      ),
    ).toBeVisible();

    await page.goto("/te");
    await expect(page.locator("header")).toContainText("శ్రీనివాస జ్యూవెల్లరి & వర్క్స్");
    await expect(page.getByText("లోహం ప్రకారం ఆభరణాలు")).toBeVisible();
    await expect(page.getByText("మా వనపర్తి షోరూమ్‌ను సందర్శించండి")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "గూగుల్ మ్యాప్స్‌లో చూడండి" }),
    ).toBeVisible();

    await page.goto("/en/contact");
    await expect(page.getByRole("link", { name: "Open in Google Maps" })).toBeVisible();
    await expect(page.locator('iframe[src*="width="]')).toHaveCount(0);
  });
});
