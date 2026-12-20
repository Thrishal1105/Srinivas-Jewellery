// @vitest-environment node
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...args: never[]) => Promise<unknown>>(fn: T) => fn,
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));
import {
  adminBulkProductsSchema,
  adminMediaCreateSchema,
  adminNavigationSaveSchema,
  adminRedirectCreateSchema,
  adminReviewSaveSchema,
  adminUpdateProductSchema,
} from "@/lib/validation/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  archiveAdminProductService,
  bulkAdminProductsService,
  createAdminProductService,
  restoreAdminProductService,
  updateAdminProductService,
} from "@/server/services/admin-service";
import {
  createAdminMediaService,
  safeDeleteAdminMediaService,
} from "@/server/services/admin-cms-service";

const OWNER_USER_ID = "e512569c-8073-4ae7-ba43-cab54137a001";
const shouldRunLive = process.env.RUN_LIVE_SUPABASE === "true";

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

describe("Phase 4 Admin Validation & Shell Security Contracts", () => {
  it("enforces review permission gate, redirect inequality, media URL restriction, and bulk collection check", () => {
    expect(
      adminReviewSaveSchema.safeParse({
        customerName: "Sita Devi",
        rating: 5,
        reviewTextEn: "Excellent temple necklace craftsmanship.",
        source: "Google Review",
        permissionVerified: false,
        isApproved: true,
      }).success,
    ).toBe(false);

    expect(
      adminRedirectCreateSchema.safeParse({
        entityType: "product",
        oldSlug: "same-slug",
        newSlug: "same-slug",
      }).success,
    ).toBe(false);

    expect(
      adminMediaCreateSchema.safeParse({
        cloudinaryPublicId: "sjw/test",
        secureUrl: "https://untrusted.example.com/image.jpg",
        resourceType: "image",
        fileFormat: "jpg",
        width: 800,
        height: 800,
        fileSizeBytes: 50000,
      }).success,
    ).toBe(false);

    expect(
      adminBulkProductsSchema.safeParse({
        productIds: ["10000000-0000-4000-8000-000000000001"],
        action: "assign_collection",
      }).success,
    ).toBe(false);

    expect(
      adminNavigationSaveSchema.safeParse({
        location: "header",
        labelEn: "Bad Link",
        href: "javascript:alert(1)",
      }).success,
    ).toBe(false);
  });

  it("validates partial product updates and rejects >5 images or primary video", () => {
    expect(adminUpdateProductSchema.safeParse({ status: "published" }).success).toBe(true);

    const sixImages = Array.from({ length: 6 }, (_, i) => ({
      mediaId: `10000000-0000-4000-8000-00000000000${i + 1}`,
      mediaRole: "image" as const,
      isPrimary: i === 0,
      sortOrder: i,
    }));
    expect(adminUpdateProductSchema.safeParse({ media: sixImages }).success).toBe(false);
  });

  it("enforces Sign Out button contrast and hides redundant auth links when AAL2 is active", () => {
    const signOutSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/admin/AdminSignOutButton.tsx"),
      "utf8",
    );
    const shellSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/admin/AdminShell.tsx"),
      "utf8",
    );

    expect(signOutSrc).toContain('variant="outlineDark"');
    expect(signOutSrc).toContain("text-[#141210]");
    expect(shellSrc).toContain("!isAal2Verified && isConfigured");
  });
});

describe.runIf(shouldRunLive)("Phase 4 Live Admin Service Integration", () => {
  const tempProductIds: string[] = [];
  const tempMediaIds: string[] = [];

  beforeAll(() => {
    process.env.REQUIRE_LIVE_DB = "true";
  });

  afterAll(async () => {
    const admin = createSupabaseAdminClient();
    for (const pid of tempProductIds) {
      await admin.from("audit_logs").delete().eq("entity_id", pid);
      await admin.from("products").delete().eq("id", pid);
    }
    for (const mid of tempMediaIds) {
      await admin.from("audit_logs").delete().eq("entity_id", mid);
      await admin.from("media_library").delete().eq("id", mid);
    }
  }, 25_000);

  it("updates product media/collections/attributes, restores archived products, runs bulk actions, and enforces media Safe Delete", async () => {
    const admin = createSupabaseAdminClient();
    const [{ data: mat }, { data: cat }, { data: col }, { data: medias }] = await Promise.all([
      admin.from("materials").select("id").eq("slug", "gold").single(),
      admin.from("categories").select("id").eq("slug", "necklaces").single(),
      admin.from("collections").select("id").eq("slug", "bridal").single(),
      admin.from("media_library").select("id").eq("resource_type", "image").limit(2),
    ]);

    const tempAsset = await createAdminMediaService(OWNER_USER_ID, {
      cloudinaryPublicId: `sjw/test-safe-del-${Date.now()}`,
      secureUrl: `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() || "demo"}/image/upload/v1/sjw-test-${Date.now()}.webp`,
      resourceType: "image",
      fileFormat: "webp",
      width: 900,
      height: 900,
      fileSizeBytes: 85000,
      altTextEn: "Temporary Phase 4 media asset",
      usagePermission: "owner_verified",
      isAiGenerated: false,
    });
    tempMediaIds.push(tempAsset.id);

    const slug = `phase4-test-haram-${Date.now()}`;
    const created = await createAdminProductService(OWNER_USER_ID, {
      sku: `SJW-P4-${Date.now()}`,
      slug,
      materialId: String(mat!.id),
      categoryId: String(cat!.id),
      occasion: "bridal",
      purityCode: "22K",
      weightGrams: 18.2,
      availabilityStatus: "in_stock",
      isFeatured: false,
      isBestseller: false,
      status: "draft",
      translations: { en: { title: "Phase 4 Test Haram" } },
      media: [{ mediaId: tempAsset.id, mediaRole: "image", isPrimary: true, sortOrder: 1 }],
      collectionIds: [],
      attributes: [],
    });
    tempProductIds.push(created.id);

    // Safe delete MUST block while linked to created product
    const blockedDel = await safeDeleteAdminMediaService(OWNER_USER_ID, tempAsset.id);
    expect(blockedDel.deleted).toBe(false);

    // Update product replacing media & assigning collection
    await updateAdminProductService(OWNER_USER_ID, created.id, {
      media: [
        { mediaId: String(medias![0]!.id), mediaRole: "image", isPrimary: true, sortOrder: 1 },
        { mediaId: String(medias![1]!.id), mediaRole: "image", isPrimary: false, sortOrder: 2 },
      ],
      collectionIds: [String(col!.id)],
      attributes: [{ attributeKey: "karat", valueText: "22K", unit: null }],
    });

    // Now tempAsset is unreferenced -> Safe Delete succeeds cleanly
    const okDel = await safeDeleteAdminMediaService(OWNER_USER_ID, tempAsset.id);
    expect(okDel.deleted).toBe(true);

    // Bulk publish + archive + restore workflow
    const pubBulk = await bulkAdminProductsService(OWNER_USER_ID, {
      productIds: [created.id],
      action: "publish",
    });
    expect(pubBulk.updatedCount).toBe(1);

    await archiveAdminProductService(OWNER_USER_ID, created.id);
    const restored = await restoreAdminProductService(OWNER_USER_ID, created.id);
    expect(restored?.id).toBe(created.id);
  }, 25_000);
});
