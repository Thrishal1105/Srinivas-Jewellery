import assert from "node:assert/strict";
import { chromium } from "playwright";
const base = process.env.SITE_URL;
assert(
  process.env.LOCAL_FIXTURES === "1" &&
    /^http:\/\/127.0.0.1:300[01]$/.test(base),
);
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
});
try {
  const page = await browser.newPage({ reducedMotion: "no-preference" });
  page.setDefaultTimeout(10000);
  await page.goto(base + "/en");
  await page.waitForTimeout(450);
  await page.keyboard.press("Tab");
  assert(
    await page
      .locator("header .brand")
      .evaluate((el) => el === document.activeElement),
  );
  const search = page.getByLabel("Search", { exact: true });
  await search.focus();
  await page.keyboard.press("Enter");
  await page.locator(".drop input").waitFor();
  assert(
    await page
      .locator(".drop input")
      .evaluate((el) => el === document.activeElement),
  );
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".slideNav, .pip").count(), 0);
  assert.equal(await page.getByLabel("Next", { exact: true }).count(), 0);
  await page.waitForFunction(
    () => /silver/i.test(document.querySelector("h1")?.textContent || ""),
    null,
    { timeout: 8000 },
  );
  await page.goto(base + "/en/contact");
  await page.locator('[name="phone"]').fill("abc");
  assert.equal(
    await page.locator('[name="phone"]').evaluate((el) => el.checkValidity()),
    false,
  );
  await page.goto(base + "/en/catalogue?type=Earrings");
  assert.equal(await page.locator(".design").count(), 4);
  assert.equal(await page.getByLabel("Sort").count(), 0);
  assert.equal(
    await page.locator("option", { hasText: "Featured first" }).count(),
    0,
  );
  await page.getByPlaceholder("Search designs").fill("nomatchxyz");
  await page.locator(".empty").waitFor();
  await page.goto(base + "/en/design/temple-jhumkas");
  const zoom = page.getByLabel("Zoom");
  await zoom.focus();
  await page.keyboard.press("Enter");
  await page.waitForSelector("dialog[open]");
  await page.keyboard.press("Escape");
  assert(await zoom.evaluate((el) => el === document.activeElement));
  console.log(
    "Keyboard navigation, search focus, carousel, zoom return focus, phone validation, type filter, sort removal and empty state passed",
  );
} finally {
  await browser.close();
}
