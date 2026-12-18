import { expect, test } from "@playwright/test";

test.describe("Phase 5 External Integrations, CSP & Remotion Showcase Controls", () => {
  test("emits strict Phase 5 CSP & security headers on public storefront routes", async ({
    request,
  }) => {
    const res = await request.get("/en");
    expect(res.status()).toBe(200);
    const headers = res.headers();
    const csp = headers["content-security-policy"] ?? "";

    expect(csp).toContain("https://res.cloudinary.com");
    expect(csp).toContain("https://api.cloudinary.com");
    expect(csp).toContain("https://www.googletagmanager.com");
    expect(csp).toContain("https://www.google-analytics.com");
    expect(csp).toContain("https://*.ingest.sentry.io");
    expect(csp).toContain("https://www.google.com");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-powered-by"]).toBeUndefined();
  });

  test("rejects unauthenticated requests to Phase 5 admin APIs", async ({
    request,
  }) => {
    const signRes = await request.post("/api/admin/media/sign", {
      data: { resourceType: "image", fileFormat: "webp", fileSizeBytes: 1024 },
    });
    expect([401, 403]).toContain(signRes.status());

    const transRes = await request.post("/api/admin/translate", {
      data: { titleEn: "Gold Necklace" },
    });
    expect([401, 403]).toContain(transRes.status());

    const importRes = await request.post("/api/admin/import", {
      data: { sourceUrl: "https://example.com", permissionVerified: true },
    });
    expect([401, 403]).toContain(importRes.status());
  });

  test("respects reduced-motion preference on PromoShowcase without console or network errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("requestfailed", (req) => {
      failedRequests.push(`${req.url()} (${req.failure()?.errorText ?? "failed"})`);
    });

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en");

    const toggle = page.getByTestId("promo-showcase-toggle");
    await expect(toggle).toBeVisible();
    await toggle.click();

    await expect(page.getByTestId("promo-showcase-notice")).toBeVisible();
    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });
});
