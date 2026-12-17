// @vitest-environment node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...args: never[]) => Promise<unknown>>(fn: T) => fn,
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import {
  dbGetAllPublishedSlugs,
  dbGetCategories,
  dbGetCollections,
  dbGetMaterials,
  dbGetProductBySlug,
  dbGetProductsByIds,
  dbQueryCatalogue,
} from "@/server/repositories/catalogue-repository";
import {
  dbGetApprovedReviews,
  dbGetHomepageSections,
  dbGetLatestMetalRates,
  dbGetSiteSettings,
} from "@/server/repositories/content-repository";
import {
  archiveAdminProductService,
  createAdminMetalRateService,
  createAdminProductService,
  updateAdminHomepageSectionsService,
  updateAdminProductService,
  updateAdminSiteSettingsService,
} from "@/server/services/admin-service";
import { publicProductsQuerySchema } from "@/lib/validation/catalogue";

function loadLocalEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (val && !process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadLocalEnv();

function base32ToBuffer(base32: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const cleaned = base32.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const char of cleaned) {
    const idx = alphabet.indexOf(char);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

function generateTotp(secret: string, offsetSteps = 0): string {
  const key = base32ToBuffer(secret);
  const counter = Math.floor(Date.now() / 1000 / 30) + offsetSteps;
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

const OWNER_USER_ID = "e512569c-8073-4ae7-ba43-cab54137a001";
const OWNER_EMAIL = "thrishalnani@gmail.com";
const OWNER_NAME = "Pro. Kalvakolu Srinivas Chari";

const shouldRunLive = process.env.RUN_LIVE_SUPABASE === "true";

describe.runIf(shouldRunLive)("Live Supabase Integration, Security, CRUD & Performance", () => {
  const tempUserIds: string[] = [];
  const tempProductIds: string[] = [];
  const tempMetalRateIds: string[] = [];
  const tempRedirectSlugs: string[] = [];
  const perfMetrics: Record<string, number> = {};

  async function ensurePermanentOwnerProfile() {
    const admin = createSupabaseAdminClient();
    await admin.from("profiles").upsert(
      {
        id: OWNER_USER_ID,
        email: OWNER_EMAIL,
        full_name: OWNER_NAME,
        is_owner: true,
      },
      { onConflict: "id" },
    );
  }

  beforeAll(async () => {
    process.env.REQUIRE_LIVE_DB = "true";
    process.env.USE_SAMPLE_FIXTURES = "false";
    await ensurePermanentOwnerProfile();
  }, 20_000);

  afterAll(async () => {
    const admin = createSupabaseAdminClient();

    for (const oldSlug of tempRedirectSlugs) {
      await admin.from("slug_redirects").delete().eq("old_slug", oldSlug);
    }

    for (const pid of tempProductIds) {
      await admin.from("audit_logs").delete().eq("entity_id", pid);
      await admin.from("products").delete().eq("id", pid);
    }

    for (const mid of tempMetalRateIds) {
      await admin.from("audit_logs").delete().eq("entity_id", mid);
      await admin.from("metal_rates").delete().eq("id", mid);
    }

    await admin.from("audit_logs").delete().in("action", ["homepage.update", "site_settings.update"]);

    // Restore permanent owner row first, then delete any temporary auth users
    await admin.from("profiles").update({ is_owner: false }).neq("id", OWNER_USER_ID);
    await ensurePermanentOwnerProfile();

    for (const uid of tempUserIds) {
      await admin.from("profiles").delete().eq("id", uid);
      await admin.auth.admin.deleteUser(uid);
    }

    console.info("[LIVE_PERF_METRICS_MS]", JSON.stringify(perfMetrics));
  }, 30_000);

  it("verifies live schema, seed counts, EN/TE translation fallback, and zero-price public data", async () => {
    const admin = createSupabaseAdminClient();
    const expectedMinCounts: Record<string, number> = {
      media_library: 18,
      materials: 5,
      categories: 13,
      collections: 7,
      products: 31,
      product_translations: 60,
      homepage_sections: 12,
      pages: 5,
      page_translations: 10,
      navigation_items: 12,
      metal_rates: 3,
      reviews: 3,
      site_settings: 1,
    };

    await Promise.all(
      Object.entries(expectedMinCounts).map(async ([table, minCount]) => {
        const { count, error } = await admin
          .from(table)
          .select("*", { count: "exact", head: true });
        expect(error, `Table ${table} failed`).toBeNull();
        expect(count ?? 0, `Table ${table} count`).toBeGreaterThanOrEqual(minCount);
      }),
    );

    const [materials, categories, collections, sections, rates, reviews, settings, slugs] =
      await Promise.all([
        dbGetMaterials(),
        dbGetCategories(),
        dbGetCollections(),
        dbGetHomepageSections(),
        dbGetLatestMetalRates(),
        dbGetApprovedReviews(),
        dbGetSiteSettings(),
        dbGetAllPublishedSlugs(),
      ]);

    expect(materials).toHaveLength(5);
    expect(categories).toHaveLength(13);
    expect(collections).toHaveLength(7);
    expect(sections).toHaveLength(12);
    expect(rates).toHaveLength(3);
    expect(reviews.length).toBeGreaterThanOrEqual(3);
    expect(settings?.businessName.en).toBe("Srinivas Jewellery & Works");
    expect(slugs).toHaveLength(31);
    expect(slugs.some((s) => !s.hasApprovedTe)).toBe(true);
  }, 60_000);

  it("verifies strict live search, filters, sorting, 24-item pagination, SQL injection resilience, and wishlist UUID batching", async () => {
    const t0 = performance.now();
    const page1 = await dbQueryCatalogue({ page: 1, limit: 24, locale: "en", sort: "newest" });
    perfMetrics.cataloguePage1Ms = Math.round((performance.now() - t0) * 100) / 100;

    expect(page1.items).toHaveLength(24);
    expect(page1.total).toBe(31);

    const page2 = await dbQueryCatalogue({ page: 2, limit: 24, locale: "en", sort: "newest" });
    expect(page2.items).toHaveLength(7);

    const tFilter = performance.now();
    const goldBridal = await dbQueryCatalogue({
      material: "gold",
      purity: "22K",
      occasion: "bridal",
      weightMin: 10,
      weightMax: 150,
      collection: "bridal",
      sort: "featured",
      locale: "en",
      page: 1,
      limit: 24,
    });
    perfMetrics.filteredQueryMs = Math.round((performance.now() - tFilter) * 100) / 100;
    expect(goldBridal.items.length).toBeGreaterThan(0);
    expect(
      goldBridal.items.every(
        (p) => p.materialSlug === "gold" && p.occasion === "bridal",
      ),
    ).toBe(true);

    const tSearch = performance.now();
    const skuMatch = await dbQueryCatalogue({ q: "SJW-PLT-001", locale: "en" });
    perfMetrics.skuSearchMs = Math.round((performance.now() - tSearch) * 100) / 100;
    expect(skuMatch.items).toHaveLength(1);
    expect(skuMatch.items[0]?.sku).toBe("SJW-PLT-001");

    const teSearch = await dbQueryCatalogue({ q: "లక్ష్మీ", locale: "te", sort: "name_asc" });
    expect(teSearch.items.length).toBeGreaterThan(0);

    // SQL / PostgREST wildcard injection strings must safely return 0 items without throwing
    const sqli = await dbQueryCatalogue({
      q: "' OR '1'='1; DROP TABLE products;--",
      purity: "%_'",
      locale: "en",
    });
    expect(sqli.items).toEqual([]);
    expect(sqli.total).toBe(0);

    // Zero price fields anywhere in returned product payloads
    const serialized = JSON.stringify(page1.items).toLowerCase();
    expect(serialized).not.toContain('"price"');
    expect(serialized).not.toContain('"mrp"');
    expect(serialized).not.toContain('"makingcharges"');

    // Wishlist batch UUIDs + Zod batch bounds
    const batchIds = page1.items.slice(0, 10).map((i) => i.id);
    const tBatch = performance.now();
    const batchProducts = await dbGetProductsByIds(batchIds);
    perfMetrics.wishlistBatch10Ms = Math.round((performance.now() - tBatch) * 100) / 100;
    expect(batchProducts).toHaveLength(10);

    const fiftyOneUuids = Array.from(
      { length: 51 },
      (_, i) => `80000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
    ).join(",");
    expect(publicProductsQuerySchema.safeParse({ ids: fiftyOneUuids }).success).toBe(false);

    const tSlug = performance.now();
    const single = await dbGetProductBySlug("lakshmi-temple-gold-haram");
    perfMetrics.singleSlugMs = Math.round((performance.now() - tSlug) * 100) / 100;
    expect(single?.sku).toBe("SJW-GLD-001");

    const tRates = performance.now();
    await dbGetLatestMetalRates();
    perfMetrics.metalRatesMs = Math.round((performance.now() - tRates) * 100) / 100;
  }, 60_000);

  it("enforces anonymous RLS, public signup disabled, non-owner AAL2 isolation, privilege escalation block, and owner AAL1 vs AAL2 MFA", async () => {
    const admin = createSupabaseAdminClient();
    const anon = createSupabasePublicClient();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim();

    // 1. Public signup must be disabled
    const { error: signupErr } = await anon.auth.signUp({
      email: `blocked-${Date.now()}@example.com`,
      password: "StrongPassword!1234",
    });
    expect(signupErr).not.toBeNull();

    // 2. Anonymous restrictions (table + 0006 column-level protection)
    const anonProfiles = await anon.from("profiles").select("id");
    expect(anonProfiles.error).not.toBeNull();
    const anonAudit = await anon.from("audit_logs").select("id");
    expect(anonAudit.error).not.toBeNull();
    const anonInternalCol = await anon.from("products").select("id, source_reference");
    expect(anonInternalCol.error).not.toBeNull();
    const anonMediaInternal = await anon.from("media_library").select("id, usage_permission");
    expect(anonMediaInternal.error).not.toBeNull();
    const anonRatesInternal = await anon.from("metal_rates").select("id, updated_by, notes");
    expect(anonRatesInternal.error).not.toBeNull();
    const anonInsertRate = await anon
      .from("metal_rates")
      .insert({ metal_type: "silver", rate_inr: 99, unit: "per_gram" });
    expect(anonInsertRate.error).not.toBeNull();

    // 3. Authenticated Non-Owner (with AAL2 TOTP verified!) cannot escalate or mutate
    const nonOwnerEmail = `nonowner-${Date.now()}@example.com`;
    const nonOwnerPassword = "NonOwner!Pass#2026";
    const { data: nonOwnerCreated, error: nonOwnerCreateErr } =
      await admin.auth.admin.createUser({
        email: nonOwnerEmail,
        password: nonOwnerPassword,
        email_confirm: true,
      });
    expect(nonOwnerCreateErr).toBeNull();
    const nonOwnerId = nonOwnerCreated.user!.id;
    tempUserIds.push(nonOwnerId);

    const nonOwnerClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error: nonOwnerSignInErr } = await nonOwnerClient.auth.signInWithPassword({
      email: nonOwnerEmail,
      password: nonOwnerPassword,
    });
    expect(nonOwnerSignInErr).toBeNull();

    const { data: noFactor, error: noEnrollErr } = await nonOwnerClient.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "NonOwner Test",
    });
    expect(noEnrollErr).toBeNull();
    expect(noFactor?.id).toBeTruthy();
    await nonOwnerClient.auth.mfa.challengeAndVerify({
      factorId: noFactor!.id,
      code: generateTotp(noFactor!.totp.secret),
    });
    const { data: noAal } = await nonOwnerClient.auth.mfa.getAuthenticatorAssuranceLevel();
    expect(noAal?.currentLevel).toBe("aal2");

    // Privilege escalation & 0007 authenticated column-level restrictions for AAL2 non-owner
    const nonOwnerInternalProd = await nonOwnerClient
      .from("products")
      .select("id, source_reference, import_job_id");
    expect(nonOwnerInternalProd.error?.code).toBe("42501");
    const nonOwnerInternalMedia = await nonOwnerClient
      .from("media_library")
      .select("id, source_reference, usage_permission");
    expect(nonOwnerInternalMedia.error?.code).toBe("42501");
    const nonOwnerInternalRates = await nonOwnerClient
      .from("metal_rates")
      .select("id, updated_by, notes");
    expect(nonOwnerInternalRates.error?.code).toBe("42501");

    const escInsert = await nonOwnerClient.from("profiles").insert({
      id: nonOwnerId,
      email: nonOwnerEmail,
      full_name: "Attacker",
      is_owner: true,
    });
    expect(escInsert.error).not.toBeNull();

    const { data: noAuditRows } = await nonOwnerClient.from("audit_logs").select("id");
    expect(noAuditRows ?? []).toHaveLength(0);

    const nonOwnerProdMut = await nonOwnerClient
      .from("products")
      .update({ is_featured: false })
      .eq("sku", "SJW-GLD-001");
    expect(nonOwnerProdMut.error).toBeNull();
    // 0 rows affected via RLS; confirm SJW-GLD-001 untouched
    const { data: verifyUntouched } = await admin
      .from("products")
      .select("is_featured")
      .eq("sku", "SJW-GLD-001")
      .single();
    expect(verifyUntouched?.is_featured).toBe(true);

    // 4. DB partial unique index prevents 2nd is_owner = true row even under service_role
    const { error: dupOwnerErr } = await admin.from("profiles").insert({
      id: nonOwnerId,
      email: nonOwnerEmail,
      full_name: "Duplicate Owner",
      is_owner: true,
    });
    expect(dupOwnerErr?.code).toBe("23505");

    // 5. Temporary Test Owner: AAL1 blocked vs AAL2 allowed + Logout + Recovery + Concurrent Media Limit + CRUD
    const testOwnerEmail = `testowner-${Date.now()}@example.com`;
    const testOwnerPassword = "OwnerTest!Pass#2026";
    const { data: ownerCreated, error: ownerCreateErr } = await admin.auth.admin.createUser({
      email: testOwnerEmail,
      password: testOwnerPassword,
      email_confirm: true,
    });
    expect(ownerCreateErr).toBeNull();
    const testOwnerId = ownerCreated.user!.id;
    tempUserIds.push(testOwnerId);

    // Temporarily assign single-owner flag to testOwnerId for live AAL1/AAL2 verification (restored in afterAll)
    await admin.from("profiles").update({ is_owner: false }).eq("id", OWNER_USER_ID);
    const { error: swapErr } = await admin.from("profiles").insert({
      id: testOwnerId,
      email: testOwnerEmail,
      full_name: "Temp Verification Owner",
      is_owner: true,
    });
    expect(swapErr).toBeNull();

    const ownerClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error: ownerLoginErr } = await ownerClient.auth.signInWithPassword({
      email: testOwnerEmail,
      password: testOwnerPassword,
    });
    expect(ownerLoginErr).toBeNull();

    // At AAL1 (before TOTP): owner can read own profile row, but is_verified_owner() is FALSE and 0007 blocks internal columns via authenticated role
    const aal1InternalProd = await ownerClient
      .from("products")
      .select("id, source_reference");
    expect(aal1InternalProd.error?.code).toBe("42501");
    const { data: aal1Check } = await ownerClient.auth.mfa.getAuthenticatorAssuranceLevel();
    expect(aal1Check?.currentLevel).toBe("aal1");
    const { data: ownProfileAtAal1 } = await ownerClient
      .from("profiles")
      .select("is_owner")
      .eq("id", testOwnerId)
      .maybeSingle();
    expect(ownProfileAtAal1?.is_owner).toBe(true);
    const { data: aal1IsVerified } = await ownerClient.rpc("is_verified_owner");
    expect(aal1IsVerified).toBe(false);
    const { data: aal1Audit } = await ownerClient.from("audit_logs").select("id");
    expect(aal1Audit ?? []).toHaveLength(0);

    // Enroll TOTP & challenge/verify -> upgrades JWT to real AAL2
    const { data: enrolled, error: enrollErr } = await ownerClient.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Test Verification TOTP",
    });
    expect(enrollErr).toBeNull();
    const { error: verifyErr } = await ownerClient.auth.mfa.challengeAndVerify({
      factorId: enrolled!.id,
      code: generateTotp(enrolled!.totp.secret),
    });
    expect(verifyErr).toBeNull();

    const { data: aal2Check } = await ownerClient.auth.mfa.getAuthenticatorAssuranceLevel();
    expect(aal2Check?.currentLevel).toBe("aal2");
    const { data: aal2IsVerified } = await ownerClient.rpc("is_verified_owner");
    expect(aal2IsVerified).toBe(true);

    // 6. Test Admin Product CRUD, Draft Protection, Archive/Restore, Slug Redirect, Audit Logs, and Concurrent Media Limit
    const { data: matRow } = await admin
      .from("materials")
      .select("id")
      .eq("slug", "gold")
      .single();
    const { data: catRow } = await admin
      .from("categories")
      .select("id")
      .eq("slug", "necklaces")
      .single();
    const { data: mediaRows } = await admin
      .from("media_library")
      .select("id")
      .eq("resource_type", "image")
      .limit(6);
    expect(mediaRows).toHaveLength(6);

    const uniqueSuffix = String(Date.now());
    const initialSlug = `live-test-haram-${uniqueSuffix}`;
    const renamedSlug = `live-test-haram-renamed-${uniqueSuffix}`;
    tempRedirectSlugs.push(initialSlug);

    const created = await createAdminProductService(testOwnerId, {
      sku: `SJW-TEST-${uniqueSuffix}`,
      slug: initialSlug,
      materialId: String(matRow!.id),
      categoryId: String(catRow!.id),
      occasion: "bridal",
      purityCode: "22K",
      weightGrams: 25.5,
      availabilityStatus: "in_stock",
      isFeatured: false,
      isBestseller: false,
      status: "draft",
      translations: {
        en: { title: "Live Test Draft Necklace", description: "Verification test item." },
      },
      media: [
        {
          mediaId: String(mediaRows![0]!.id),
          mediaRole: "image",
          isPrimary: true,
          sortOrder: 1,
        },
      ],
      collectionIds: [],
      attributes: [],
    });
    tempProductIds.push(created.id);

    // Draft invisible to anon, owner AAL1, and non-owner AAL2; visible to owner AAL2 via RLS!
    expect(await dbGetProductBySlug(initialSlug)).toBeNull();
    const { data: nonOwnerDraft } = await nonOwnerClient
      .from("products")
      .select("id")
      .eq("id", created.id);
    expect(nonOwnerDraft ?? []).toHaveLength(0);
    const { data: ownerAal2Draft } = await ownerClient
      .from("products")
      .select("id, status")
      .eq("id", created.id)
      .maybeSingle();
    expect(ownerAal2Draft?.status).toBe("draft");

    // Single primary image index enforcement (idx_product_single_primary_image) while < 5 images
    const primaryDup = await admin.from("product_media").insert({
      product_id: created.id,
      media_id: mediaRows![1]!.id,
      media_role: "image",
      is_primary: true,
      sort_order: 2,
    });
    expect(primaryDup.error?.code).toBe("23505");

    // Concurrent max 5 images trigger enforcement (0008 FOR UPDATE row lock prevents TOCTOU race)
    const concurrentResults = await Promise.all(
      mediaRows!.slice(1).map((m, idx) =>
        admin.from("product_media").insert({
          product_id: created.id,
          media_id: m.id,
          media_role: "image",
          is_primary: false,
          sort_order: idx + 2,
        }),
      ),
    );
    expect(concurrentResults.filter((r) => !r.error)).toHaveLength(4);
    expect(concurrentResults.filter((r) => r.error).map((r) => r.error!.code)).toContain(
      "23514",
    );
    const { count: imgCount } = await admin
      .from("product_media")
      .select("*", { count: "exact", head: true })
      .eq("product_id", created.id);
    expect(imgCount).toBe(5);

    // Publish + Rename slug (creates slug_redirect) + Archive + Restore
    await updateAdminProductService(testOwnerId, created.id, {
      status: "published",
      slug: renamedSlug,
    });
    expect((await dbGetProductBySlug(renamedSlug))?.id).toBe(created.id);

    const { data: redirectRow } = await anon
      .from("slug_redirects")
      .select("new_slug")
      .eq("entity_type", "product")
      .eq("old_slug", initialSlug)
      .maybeSingle();
    expect(redirectRow?.new_slug).toBe(renamedSlug);

    await archiveAdminProductService(testOwnerId, created.id);
    expect(await dbGetProductBySlug(renamedSlug)).toBeNull();

    await updateAdminProductService(testOwnerId, created.id, {
      isArchived: false,
      status: "published",
    });
    expect((await dbGetProductBySlug(renamedSlug))?.id).toBe(created.id);

    // Metal rate, homepage section & site settings live write + restore
    const createdRate = await createAdminMetalRateService(testOwnerId, {
      metalType: "silver",
      rateInr: 101.5,
      unit: "per_gram",
      notes: "Live test metal rate",
    });
    tempMetalRateIds.push(createdRate.id);

    await updateAdminHomepageSectionsService(testOwnerId, {
      sections: [{ sectionKey: "reviews", displayOrder: 11, isEnabled: false }],
    });
    await updateAdminHomepageSectionsService(testOwnerId, {
      sections: [{ sectionKey: "reviews", displayOrder: 11, isEnabled: true }],
    });

    await updateAdminSiteSettingsService(testOwnerId, {
      floatingWhatsappEnabled: false,
    });
    await updateAdminSiteSettingsService(testOwnerId, {
      floatingWhatsappEnabled: true,
    });

    // Audit log written and readable via owner AAL2 RLS
    const { data: auditRows } = await ownerClient
      .from("audit_logs")
      .select("action")
      .eq("entity_id", created.id);
    expect((auditRows ?? []).map((r) => r.action)).toEqual(
      expect.arrayContaining([
        "product.create",
        "product.update",
        "product.archive",
      ]),
    );

    // Password recovery link exchanges to AAL1 (still must complete TOTP AAL2)
    const { data: recLink } = await admin.auth.admin.generateLink({
      type: "recovery",
      email: testOwnerEmail,
    });
    const tokenHash = recLink.properties?.hashed_token;
    expect(tokenHash).toBeTruthy();

    const recoveryClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error: recVerifyErr } = await recoveryClient.auth.verifyOtp({
      type: "recovery",
      token_hash: tokenHash!,
    });
    expect(recVerifyErr).toBeNull();
    const { data: recAal } = await recoveryClient.auth.mfa.getAuthenticatorAssuranceLevel();
    expect(recAal?.currentLevel).toBe("aal1");

    // Sign out revokes session; invalid JWT rejected cleanly
    await ownerClient.auth.signOut({ scope: "local" });
    const { data: afterLogout } = await ownerClient.auth.getUser();
    expect(afterLogout.user).toBeNull();
    const { data: invalidJwtUser } = await anon.auth.getUser("invalid.jwt.token");
    expect(invalidJwtUser.user).toBeNull();
  }, 120_000);
});
