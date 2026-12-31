import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import sharp from "sharp";
const base = process.env.SITE_URL;
assert(
  process.env.LOCAL_FIXTURES === "1" &&
    /^http:\/\/127.0.0.1:300[01]$/.test(base),
);
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
});
try {
  const page = await b.newPage({ reducedMotion: "reduce" });
  await page.route("**/*", (r) =>
    r.request().url().startsWith(base) || r.request().url().startsWith("data:")
      ? r.continue()
      : r.abort(),
  );
  page.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  fs.mkdirSync("evidence", { recursive: true });
  fs.mkdirSync(".review", { recursive: true });
  async function capture(label, w) {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = "eager";
          return i.decode();
        }),
      );
    });
    await page.waitForTimeout(100);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    console.log(label, w, overflow);
    assert.equal(overflow, 0);
    const img = await page.screenshot({
      fullPage: true,
      type: "jpeg",
      quality: 93,
    });
    await sharp(img)
      .webp({ quality: 86 })
      .toFile("evidence/" + label + "-" + w + ".webp");
    const viewport = await page.screenshot({ type: "jpeg", quality: 88 });
    await sharp(viewport)
      .resize({ width: w > 1000 ? 735 : w > 600 ? 530 : 290 })
      .jpeg({ quality: 88 })
      .toFile(".review/" + label + "-" + w + ".jpg");
  }
  for (const w of [1440, 390, 1024, 768]) {
    await page.setViewportSize({ width: w, height: w === 390 ? 844 : 940 });
    for (const [label, path] of Object.entries({
      home: "",
      catalogue: "/catalogue",
      detail: "/design/temple-jhumkas",
      about: "/about",
      services: "/services",
      contact: "/contact",
    })) {
      await page.goto(base + "/en" + path);
      await capture(label, w);
    }
    if (w === 1440 || w === 390) {
      await page.goto(base + "/te");
      await capture("telugu", w);
    }
    if (w === 1440) {
      await page.goto(base + "/admin");
      await capture("login", w);
      const r = await page.request.post(base + "/api/manage", {
        headers: { Origin: base },
        data: {
          action: "login",
          email: "owner@example.test",
          password: process.env.LOCAL_PASSWORD,
        },
      });
      assert.equal(r.status(), 200);
    }
    for (const [i, label] of [
      "overview",
      "products",
      "media",
      "rates",
      "settings",
    ].entries()) {
      await page.goto(base + "/admin?section=" + i);
      await page
        .locator(".adminHeading h1")
        .filter({
          hasText: [
            "Overview",
            "Products",
            "Media Library",
            "Daily Rates",
            "Store Settings",
          ][i],
        })
        .waitFor();
      await capture(label, w);
      if (i === 1) {
        await page.locator(".productName").first().click();
        await capture("editor", w);
      }
    }
  }
} finally {
  await b.close();
}
