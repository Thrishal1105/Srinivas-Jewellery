import { expect, test } from "@playwright/test";

test.describe("Catalogue Search, Filters, Sorting & Load More", () => {
  test("filters by material and purity with URL sync and loads more items", async ({
    page,
  }) => {
    await page.goto("/en/jewellery");

    const initialCards = page.getByTestId("product-card");
    await expect(initialCards).toHaveCount(24);

    const loadMoreBtn = page.getByTestId("load-more-button");
    await expect(loadMoreBtn).toBeVisible();
    await loadMoreBtn.click();
    await expect(initialCards).toHaveCount(31);

    // Filter by Gold + 22K
    await page.locator("#filter-material").selectOption("gold");
    await expect(page).toHaveURL(/material=gold/);
    await page.locator("#filter-purity").selectOption("22K");
    await expect(page).toHaveURL(/purity=22K/);

    // Verify no price sort option exists
    const sortOptions = await page
      .locator("#catalogue-sort option")
      .allTextContents();
    expect(sortOptions.join(" ").toLowerCase()).not.toContain("price");
  });

  test("searches by SKU and handles empty results with Clear All", async ({
    page,
  }) => {
    await page.goto("/en/search");
    await page.getByTestId("catalogue-search-input").fill("SJW-PLT-001");
    await page.getByRole("button", { name: "Search Jewellery" }).click();

    await expect(page).toHaveURL(/q=SJW-PLT-001/);
    await expect(page.getByTestId("product-card")).toHaveCount(1);
    await expect(page.getByText("Pt 950 Contemporary Box Chain")).toBeVisible();

    await page.getByTestId("catalogue-search-input").fill("NONEXISTENT_XYZ_999");
    await page.getByRole("button", { name: "Search Jewellery" }).click();
    await expect(page.getByText("No matching jewellery found")).toBeVisible();

    await page.locator("section").getByRole("button", { name: "Clear All" }).click();
    await expect(page.getByTestId("product-card").first()).toBeVisible();
  });
});
