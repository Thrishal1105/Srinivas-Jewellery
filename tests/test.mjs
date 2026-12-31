import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
let base = process.env.SITE_URL;
if (
  !process.env.LOCAL_PASSWORD ||
  process.env.LOCAL_FIXTURES !== "1" ||
  !["http://127.0.0.1:3000", "http://127.0.0.1:3001"].includes(base)
)
  throw Error("Use throwaway fixtures");
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
});
try {
  let page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.route("https://www.google.com/**", (r) =>
    r.fulfill({ body: "Map placeholder" }),
  );
  assert(!fs.existsSync(".shop"), "Use a clean disposable extraction");
  for (const action of [
    "upload",
    "replaceMedia",
    "removeMedia",
    "settings",
    "save",
    "delete",
  ])
    assert.equal(
      (
        await page.request.post(base + "/api/manage", {
          headers: { Origin: base },
          data: { action },
        })
      ).status(),
      401,
    );

  let goto = async (path) => {
    let r = await page.goto(base + path);
    assert.equal(r.status(), 200);
    await page.waitForTimeout(220);
  };
  let api = async (data) =>
    (
      await page.request.post(base + "/api/manage", {
        headers: { Origin: base },
        data,
      })
    ).status();
  assert.equal(await api({ action: "rates" }), 401);
  assert.equal(
    await api({
      action: "login",
      email: "owner@example.test",
      password: "incorrect",
    }),
    401,
  );
  await goto("/");
  assert.equal(new URL(page.url()).pathname, "/en");
  assert.equal(
    (
      await page.request.post(base + "/api/manage", {
        headers: { Origin: "https://example.invalid" },
        data: { action: "login" },
      })
    ).status(),
    403,
  );
  for (let width of [390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 930 });
    for (let lang of ["en", "te"])
      for (let route of [
        "",
        "/catalogue",
        "/about",
        "/contact",
        "/services",
        "/design/lotus-peacock-pendant",
      ]) {
        await goto("/" + lang + route);
        assert.equal(
          await page
            .locator(
              'meta[name="google-site-verification"],meta[name="msvalidate.01"],script[src*="googletagmanager"],script[src*="google-analytics"]',
            )
            .count(),
          0,
        );
        assert.equal(
          await page.evaluate(() => typeof window.gtag),
          "undefined",
        );
        assert.doesNotMatch(
          await page.locator("body").innerText(),
          /\bdemo\b|డెమో|AI ·/i,
        );
        assert.equal(await page.locator(".reference-label").count(), 0);
        assert(
          await page.locator("header").evaluate((el) => el.offsetHeight <= 72),
        );
        assert.equal(await page.locator("footer").count(), 1);
        assert.equal(
          await page
            .locator("h1")
            .evaluate((el) => getComputedStyle(el).animationName),
          "none",
        );
        assert.equal(await page.locator("html").getAttribute("lang"), lang);
        assert.equal(await page.locator("link[hreflang]").count(), 3);
        assert.equal(
          await page
            .locator("meta[name=robots]")
            .first()
            .getAttribute("content"),
          "noindex",
        );
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          width + lang + route,
        );
        await page.evaluate(() =>
          Promise.all(
            [...document.images].map((i) => {
              i.loading = "eager";
              return i.decode();
            }),
          ),
        );
      }
    console.log("Layouts passed", width);
  }
  for (const product of JSON.parse(fs.readFileSync("seed.json")).products) {
    for (const lang of ["en", "te"]) {
      const response = await page.request.get(
        base + "/" + lang + "/design/" + product.id,
      );
      assert.equal(response.status(), 200);
      const html = await response.text();
      assert(
        html.includes("application/ld+json") &&
          html.includes('rel="canonical"'),
      );
    }
  }
  console.log("42 design routes passed");
  await goto("/en");
  assert.equal(await page.locator(".slideNav, .pip").count(), 0);
  assert.equal(await page.getByLabel("Next", { exact: true }).count(), 0);
  assert.equal(await page.getByLabel("Previous", { exact: true }).count(), 0);
  await page.getByLabel("Search", { exact: true }).click();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".drop").count(), 0);
  await goto("/en/catalogue");
  await page.getByLabel("All materials").selectOption("Gold");
  await page.getByLabel("All categories").selectOption("Neck");
  await page.getByPlaceholder("Search designs").fill("lotus");
  assert.equal(await page.locator(".design").count(), 1);
  await page.locator(".design").click();
  await page.locator(".detail").waitFor();
  const links = await page
    .locator(".design")
    .evaluateAll((items) => items.map((a) => a.href));
  assert(
    links.length &&
      new Set(links).size === links.length &&
      !links.includes(page.url()),
  );
  await page.getByLabel("Zoom").click();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog[open]").count(), 0);
  assert.match(
    decodeURIComponent(await page.locator("article .btn").getAttribute("href")),
    /Lotus peacock pendant/,
  );
  await goto("/te/contact");
  await page.route("https://wa.me/**", (r) => r.fulfill({ status: 204 }));
  assert.equal(await page.locator("iframe").count(), 0);
  await page.locator(".map button").click();
  assert.match(
    await page.locator("iframe").getAttribute("src"),
    /^https:\/\/www.google.com\/maps/,
  );
  assert.equal(
    await page.locator("form").evaluate((el) => el.checkValidity()),
    false,
  );
  await page.locator('[name="name"]').fill("Test Name");
  await page.locator('[name="phone"]').fill("1234567890");
  await page.locator("textarea").fill("నమస్కారం");
  let request = page.waitForRequest("https://wa.me/**");
  await page.locator("form button").click({ noWaitAfter: true });
  assert.match(decodeURIComponent((await request).url()), /నమస్కారం/);
  assert.match(
    await (await page.request.get(base + "/sitemap.xml")).text(),
    /te\/design/,
  );
  assert.match(
    await (await page.request.get(base + "/robots.txt")).text(),
    /Disallow: \/$/,
  );
  console.log("Search, SEO and WhatsApp passed");
  await goto("/admin");
  await page.getByLabel("Email").fill("owner@example.test");
  await page.getByLabel("Password").fill(process.env.LOCAL_PASSWORD);
  async function click(name) {
    await Promise.all([
      page.waitForEvent("load", { timeout: 20000 }),
      page.getByRole("button", { name, exact: true }).first().click(),
    ]);
    await page.waitForTimeout(300);
  }
  await click("Sign in");
  await goto("/admin?section=3");
  await page.getByLabel("22K Gold ₹/g").fill("101");
  await page.getByText("Update rates", { exact: true }).click();
  await click("Confirm");
  await goto("/te");
  assert.match(await page.locator("aside").innerText(), /101/);
  await goto("/admin");

  let row = () => JSON.parse(fs.readFileSync(".shop"));
  let product = row().data.products[0];
  assert.equal(
    await api({
      action: "save",
      rev: row().rev,
      id: product.id,
      product: { ...product, status: "Available" },
    }),
    400,
  );
  assert.equal(
    await api({
      action: "save",
      rev: row().rev,
      product: { ...product, photos: [{ file: "YmFk" }] },
    }),
    400,
  );
  assert.equal(await api({ action: "rates", rev: -1 }), 409);
  const sharp = (await import("sharp")).default;
  const fixture = async (width, height) => ({
    file: (
      await sharp({
        create: { width, height, channels: 3, background: "white" },
      })
        .png()
        .toBuffer()
    ).toString("base64"),
  });
  const valid = await fixture(200, 200);
  for (const photos of [
    [],
    Array(7).fill(valid),
    [await fixture(199, 200)],
    [valid, { file: "YmFk" }],
    [{ key: "media/other" }],
  ]) {
    assert.equal(
      await api({
        action: "save",
        rev: row().rev,
        product: { ...product, photos },
      }),
      400,
    );
    assert.equal(
      fs.existsSync(".media") ? fs.readdirSync(".media").length : 0,
      0,
    );
  }
  console.log("Photo boundaries and rollback passed");
  const post = (action, fields = {}) =>
    api({ action, rev: row().rev, ...fields });
  await goto("/admin?section=4");
  for (const [k, v] of Object.entries({
    hours: "Fixture time",
    address: "Test address",
    whatsapp: "12025550124",
    phone: "12025550125",
    map: "https://www.google.com/maps/search/?api=1&query=Test",
  }))
    await page.locator('input[name="' + k + '"]').fill(v);
  await click("Save settings");
  assert.equal(
    await post("settings", {
      settings: { ...row().data.settings, map: "https://example.com/maps/" },
    }),
    400,
  );
  for (const path of ["/en", "/en/contact", "/en/catalogue"]) {
    await goto(path);
    assert.match(await page.locator("footer").innerText(), /Fixture time/);
    assert.equal(
      await page.locator('footer a[href="tel:+12025550125"]').count(),
      1,
    );
    assert.equal(
      await page.locator('footer a[href^="https://wa.me/12025550124"]').count(),
      1,
    );
  }
  await goto("/admin?section=2");
  await page.getByLabel("Upload photo").setInputFiles("public/ref/2-480.webp");
  await click("Save photo");
  const shared = row().data.library[0];
  assert.equal(shared.width, 480);
  await goto("/admin?section=1");
  await page.getByText("Add product", { exact: true }).click();
  await page.getByLabel("Product name").fill("Local check");
  await page.getByLabel("Description").fill("Test detail");
  await page.getByText("తెలుగు", { exact: true }).click();
  await page.getByLabel("పేరు").fill("నమూనా");
  await page.getByLabel("వివరణ").fill("వివరాలు");
  await page.getByLabel("Weight (g)").fill("4.25");
  await page.getByLabel("Purity").fill("Test purity");
  await page.getByText("Choose from library").click();
  await page.locator(".picker button").first().click();
  await page.getByLabel("Add photo").setInputFiles("public/ref/3-480.webp");
  await page.locator(".photoRow").nth(1).waitFor();
  await page.getByLabel("Move up").nth(1).click();
  await click("Save product");
  const first = () => row().data.products[0];
  let item = first();
  assert.equal(item.photos.length, 2);
  assert.equal(item.photos[1].key, shared.key);
  assert.equal(await post("removeMedia", { key: shared.key }), 422);
  assert.equal(await post("save", { product: { ...item, grams: "-1" } }), 400);
  await goto("/en/design/" + item.id);
  assert.match(await page.locator("dl").innerText(), /4.25 g/);
  await page.getByLabel("Photo 2").click();
  assert.match(
    await page.locator(".lead img").getAttribute("src"),
    new RegExp(shared.key),
  );
  assert.equal(
    await post("save", { product: { ...item, n: "Second test" } }),
    200,
  );
  assert.equal(
    await post("replaceMedia", {
      key: shared.key,
      name: "Replacement",
      ...valid,
    }),
    200,
  );
  const changed = first().photos[1].key;
  assert.notEqual(changed, shared.key);
  assert.equal(row().data.products[1].photos[1].key, changed);
  assert.equal(
    fs.existsSync(".media/" + shared.key.slice(6) + "-480.webp"),
    false,
  );
  assert.equal(await post("removeMedia", { key: changed }), 422);
  assert.equal(await post("delete", { id: first().id }), 200);
  await goto("/admin?section=1");
  await page.getByLabel("Edit Local check").click();
  await page.getByLabel("Remove", { exact: true }).first().click();
  await page
    .getByLabel("Replace", { exact: true })
    .first()
    .setInputFiles("public/ref/7-480.webp");
  await page.waitForTimeout(300);
  await click("Save product");
  assert.equal(first().photos.length, 1);
  await page.getByLabel("Delete Local check").click();
  await click("Confirm");
  assert.equal(
    (await page.request.get(base + "/en/design/" + item.id)).status(),
    404,
  );
  for (const f of row().data.library)
    assert.equal(await post("removeMedia", { key: f.key }), 200);
  assert.equal(fs.readdirSync(".media").length, 0);
  assert.equal(await api({ action: "logout" }), 200);
  assert.equal(await post("settings"), 401);
  assert.deepEqual(errors, []);
  console.log(
    "Owner, settings, rates, shared asset replacement, deletion, product editing, logout passed",
  );
} finally {
  await browser.close();
}
