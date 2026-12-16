import { expect, test } from "@playwright/test";

test.describe("Navigation, Mega Menu & Language Switching", () => {
  test("redirects / to /en and switches cleanly between EN and TE", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await page.getByRole("link", { name: "తెలుగు", exact: true }).click();
    await expect(page).toHaveURL(/\/te$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "te");

    await page.getByRole("link", { name: "EN", exact: true }).click();
    await expect(page).toHaveURL(/\/en$/);
  });

  test("opens and closes desktop mega menu via click and Escape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en", { waitUntil: "networkidle" });

    const trigger = page.getByRole("button", { name: "Jewellery" });
    await trigger.click();
    const menu = page.locator("#desktop-jewellery-mega-menu");
    await expect(menu).toBeVisible();
    await expect(menu.getByText("Necklaces")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  });

  test("keeps /admin English-only and excludes /api from locale rewriting", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page).not.toHaveURL(/\/(en|te)\/admin/);
    await expect(page).toHaveURL(/\/admin(\/login)?$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    const apiRes = await page.request.get("/api/nonexistent-phase2-probe");
    expect(apiRes.status()).toBe(404);
    expect(apiRes.url()).not.toContain("/en/api");
  });
});
