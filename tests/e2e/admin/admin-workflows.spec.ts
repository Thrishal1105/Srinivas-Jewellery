import crypto from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

net.setDefaultAutoSelectFamilyAttemptTimeout(5000);

const OWNER_ID = "e512569c-8073-4ae7-ba43-cab54137a001";
const OWNER_EMAIL = "thrishalnani@gmail.com";

function readEnvFile(): Record<string, string> {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return {};
  const map: Record<string, string> = {};
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i > 0) map[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return map;
}

function base32ToBuffer(base32: string): Buffer {
  const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const cleaned = base32.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of cleaned) {
    const i = alpha.indexOf(ch);
    if (i === -1) continue;
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

function generateTotp(secret: string): string {
  const key = base32ToBuffer(secret);
  const counter = Math.floor(Date.now() / 1000 / 30);
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter), 0);
  const hmac = crypto.createHmac("sha1", key).update(msg).digest();
  const offset = (hmac[hmac.length - 1] ?? 0) & 0x0f;
  const code =
    (((hmac[offset] ?? 0) & 0x7f) << 24) |
    (((hmac[offset + 1] ?? 0) & 0xff) << 16) |
    (((hmac[offset + 2] ?? 0) & 0xff) << 8) |
    ((hmac[offset + 3] ?? 0) & 0xff);
  return String(code % 1_000_000).padStart(6, "0");
}

const ALL_20_ADMIN_ROUTES = [
  "/admin",
  "/admin/products",
  "/admin/materials",
  "/admin/categories",
  "/admin/collections",
  "/admin/media",
  "/admin/homepage",
  "/admin/pages",
  "/admin/navigation",
  "/admin/translations",
  "/admin/metal-rates",
  "/admin/reviews",
  "/admin/imports/bulk",
  "/admin/imports/external",
  "/admin/analytics",
  "/admin/seo",
  "/admin/settings",
  "/admin/security",
  "/admin/logs",
  "/admin/backups",
  "/admin/help",
];

test.describe("Admin Panel Security & Accessibility (Public / Unauthenticated)", () => {
  test("blocks unauthenticated admin APIs and enforces noindex login redirect", async ({
    page,
  }) => {
    const res = await page.request.get("/admin/products", { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers()["location"]).toContain("/admin/login");
    expect(res.headers()["x-robots-tag"]).toContain("noindex");
    expect(res.headers()["cache-control"]).toContain("no-store");

    const apiRes = await page.request.get("/api/admin/analytics");
    expect(apiRes.status()).toBe(401);

    await page.goto("/admin/login");
    await expect(page.getByRole("heading", { name: "Owner Sign In" })).toBeVisible();

    const axeResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const severe = axeResults.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious",
    );
    expect(severe).toEqual([]);
  });
});

test.describe("Admin Panel Authenticated E2E Workflows (All 20 Modules)", () => {
  test.describe.configure({ mode: "serial" });
  test.slow();

  const envMap = { ...readEnvFile(), ...process.env };
  const supaUrl = envMap.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = envMap.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = envMap.SUPABASE_SERVICE_ROLE_KEY;
  const hasLiveKeys = Boolean(supaUrl && anonKey && serviceKey);

  let tempUserId: string | null = null;
  let cookieName = "";
  let cookieValue = "";
  const createdProductSlugs: string[] = [];
  const createdRateIds: string[] = [];

  test.beforeAll(async ({}, testInfo) => {
    testInfo.setTimeout(90_000);
    if (!hasLiveKeys) return;
    const admin = createClient(supaUrl!, serviceKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const projectRef = new URL(supaUrl!).hostname.split(".")[0];
    cookieName = `sb-${projectRef}-auth-token`;

    const tempEmail = `e2e-admin-${Date.now()}@example.com`;
    const tempPass = "E2eAdmin!Verify#2026";
    let uData: { user: { id: string } | null } = { user: null };
    let uErr: { message?: string } | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await admin.auth.admin.createUser({
        email: tempEmail,
        password: tempPass,
        email_confirm: true,
      });
      uData = res.data;
      uErr = res.error;
      if (!uErr && uData.user) break;
      await new Promise((r) => setTimeout(r, 800));
    }
    if (uErr || !uData.user) {
      throw new Error(`Failed to create temp E2E admin user: ${uErr?.message ?? "unknown"}`);
    }
    tempUserId = uData.user.id;

    await admin.from("profiles").update({ is_owner: false }).eq("id", OWNER_ID);
    await admin.from("profiles").insert({
      id: tempUserId,
      email: tempEmail,
      full_name: "E2E Admin Owner",
      is_owner: true,
    });

    const client = createClient(supaUrl!, anonKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    await client.auth.signInWithPassword({ email: tempEmail, password: tempPass });
    const { data: enrolled, error: enrollErr } = await client.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "E2E TOTP",
    });
    if (enrollErr || !enrolled) {
      throw new Error(`Failed to enroll temp TOTP: ${enrollErr?.message ?? "unknown"}`);
    }
    await client.auth.mfa.challengeAndVerify({
      factorId: enrolled.id,
      code: generateTotp(enrolled.totp.secret),
    });
    const { data: sess } = await client.auth.getSession();
    cookieValue = `base64-${Buffer.from(JSON.stringify(sess.session)).toString("base64url")}`;
  });

  test.afterAll(async ({}, testInfo) => {
    testInfo.setTimeout(90_000);
    if (!hasLiveKeys) return;
    const admin = createClient(supaUrl!, serviceKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    for (const slug of createdProductSlugs) {
      const { data: prod } = await admin.from("products").select("id").eq("slug", slug).maybeSingle();
      if (prod) {
        await admin.from("audit_logs").delete().eq("entity_id", prod.id);
        await admin.from("products").delete().eq("id", prod.id);
      }
    }
    for (const rid of createdRateIds) {
      await admin.from("audit_logs").delete().eq("entity_id", rid);
      await admin.from("metal_rates").delete().eq("id", rid);
    }
    await admin.from("audit_logs").delete().in("action", ["homepage.update"]);

    await admin.from("profiles").update({ is_owner: false }).neq("id", OWNER_ID);
    await admin.from("profiles").upsert(
      {
        id: OWNER_ID,
        email: OWNER_EMAIL,
        full_name: "Pro. Kalvakolu Srinivas Chari",
        is_owner: true,
      },
      { onConflict: "id" },
    );

    if (tempUserId) {
      await admin.from("profiles").delete().eq("id", tempUserId);
      await admin.auth.admin.deleteUser(tempUserId);
    }
  });

  test("renders all 20 English-only admin modules, hides redundant auth buttons, passes Sign Out contrast & responsive checks", async ({
    context,
    page,
  }) => {
    test.setTimeout(90_000);
    test.skip(!hasLiveKeys, "Requires live Supabase credentials");
    await context.addCookies([
      {
        name: cookieName,
        value: cookieValue,
        domain: "localhost",
        path: "/",
      },
    ]);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/admin");

    await expect(
      page.getByRole("heading", { name: "Your jewellery workspace." }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Verify TOTP MFA" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();

    const axeDashboard = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const severeDash = axeDashboard.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious",
    );
    expect(severeDash).toEqual([]);

    for (const route of ALL_20_ADMIN_ROUTES) {
      await page.goto(route);
      await expect(page).toHaveURL(new RegExp(`${route}$`));
      await expect(page.locator("h1").first()).toBeVisible();
    }

    for (const vp of [
      { width: 320, height: 640 },
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto("/admin/products");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow, `Admin overflow at ${vp.width}px`).toBe(false);
    }
  });

  test("executes product create -> preview (?preview=1) -> publish -> archive -> restore and metal rate / homepage updates", async ({
    context,
    page,
  }) => {
    test.setTimeout(90_000);
    test.skip(!hasLiveKeys, "Requires live Supabase credentials");
    await context.addCookies([
      {
        name: cookieName,
        value: cookieValue,
        domain: "localhost",
        path: "/",
      },
    ]);

    await page.setViewportSize({ width: 1440, height: 900 });
    const unique = Date.now();
    const sku = `SJW-E2E-${unique}`;
    const slug = `e2e-temple-ring-${unique}`;
    createdProductSlugs.push(slug);

    // 1. Create draft product via UI
    await page.goto("/admin/products/new");
    await page.locator("#prod-title-en").fill("E2E Temple Gold Ring");
    await page.locator("summary", { hasText: "Advanced product options" }).click();
    await page.locator("#prod-sku").fill(sku);
    await page.locator("#prod-slug").fill(slug);
    await page.getByRole("button", { name: "Add Images" }).click();
    const modal = page.getByRole("dialog", { name: /Select Product Images/i });
    await modal.locator("div.grid button").first().click();
    await modal.getByRole("button", { name: /Confirm Selection/i }).click();

    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page).toHaveURL(/\/admin\/products\/[0-9a-f-]+$/, { timeout: 15_000 });

    // 2. Preview (?preview=1) renders uncached AAL2 draft preview banner
    await page.goto(`/en/product/${slug}?preview=1`);
    await expect(page.getByText(/Owner Preview Mode/i)).toBeVisible();
    await expect(page.getByRole("heading", { name: "E2E Temple Gold Ring" })).toBeVisible();

    // 3. Publish -> Archive -> Restore via UI
    await page.goBack();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText(/Product published and storefront caches revalidated/i)).toBeVisible({
      timeout: 15_000,
    });

    await page.getByRole("button", { name: "Archive" }).click();
    await expect(page.getByText(/Product archived cleanly/i)).toBeVisible({ timeout: 15_000 });

    await page.getByRole("button", { name: "Restore" }).click();
    await expect(page.getByText(/Product restored to Draft status/i)).toBeVisible({
      timeout: 15_000,
    });

    // 4. Metal Rate update -> verify API & clean up
    await page.goto("/admin/metal-rates");
    await page.locator("#rate-metal-type").selectOption("silver");
    await page.locator("#rate-inr-input").fill("109.25");
    await page.getByRole("button", { name: "Update Metal Rate" }).click();
    await expect(page.getByText(/109\.25/).first()).toBeVisible({ timeout: 15_000 });

    const admin = createClient(supaUrl!, serviceKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: latestRate } = await admin
      .from("metal_rates")
      .select("id")
      .eq("metal_type", "silver")
      .eq("rate_inr", 109.25)
      .order("recorded_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (latestRate) createdRateIds.push(latestRate.id);

    // 5. Homepage section visibility save
    await page.goto("/admin/homepage");
    await page.getByRole("button", { name: "Save All Homepage Changes" }).click();
    await expect(
      page.getByText(/Homepage section order, visibility, and content saved/i),
    ).toBeVisible({ timeout: 15_000 });
  });
});
