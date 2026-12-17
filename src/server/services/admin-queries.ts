import "server-only";
import { redirect } from "next/navigation";
import { requireVerifiedOwner } from "@/lib/auth/guard";
import {
  repoGetBackupTableCounts,
  repoGetDashboardStats,
  repoGetSeoAudit,
  repoGetSiteSettingsAdmin,
  repoListAdminProducts,
  repoGetAdminProductById,
  repoListAttributeDefinitions,
  repoListAuditLogs,
  repoListCategoriesWithAttributes,
  repoListCollectionsWithCounts,
  repoListHomepageSectionsAdmin,
  repoListImportJobs,
  repoListMaterials,
  repoListMediaLibrary,
  repoListMetalRatesHistory,
  repoListNavigationAdmin,
  repoListPagesAdmin,
  repoListReviewsAdmin,
  repoListTranslationBacklog,
} from "@/server/repositories/admin-repository";

async function assertAdminPageAccess() {
  const auth = await requireVerifiedOwner();
  if (!auth.ok) {
    if (auth.code === "SUPABASE_UNCONFIGURED") {
      return null;
    }
    if (auth.code === "MFA_REQUIRED") {
      redirect("/admin/mfa-verify");
    }
    if (auth.code === "FORBIDDEN") {
      redirect("/admin/login?error=forbidden");
    }
    redirect("/admin/login");
  }
  return auth.context;
}

export async function getAdminDashboardData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  return {
    owner: ctx,
    stats: await repoGetDashboardStats(),
  };
}

export async function getAdminProductsPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  const [products, materials, categories, collections] = await Promise.all([
    repoListAdminProducts(),
    repoListMaterials(),
    repoListCategoriesWithAttributes(),
    repoListCollectionsWithCounts(),
  ]);
  return { products, materials, categories, collections };
}

export async function getAdminProductFormData(productId?: string) {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  const [materials, categories, collections, mediaLibrary, product] = await Promise.all([
    repoListMaterials(),
    repoListCategoriesWithAttributes(),
    repoListCollectionsWithCounts(),
    repoListMediaLibrary(),
    productId ? repoGetAdminProductById(productId) : Promise.resolve(null),
  ]);
  return { materials, categories, collections, mediaLibrary, product };
}

export async function getAdminMaterialsPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  const [materials, mediaLibrary] = await Promise.all([
    repoListMaterials(),
    repoListMediaLibrary(),
  ]);
  return { materials, mediaLibrary };
}

export async function getAdminCategoriesPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  const [categories, attributes, mediaLibrary] = await Promise.all([
    repoListCategoriesWithAttributes(),
    repoListAttributeDefinitions(),
    repoListMediaLibrary(),
  ]);
  return { categories, attributes, mediaLibrary };
}

export async function getAdminCollectionsPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  const [collections, mediaLibrary] = await Promise.all([
    repoListCollectionsWithCounts(),
    repoListMediaLibrary(),
  ]);
  return { collections, mediaLibrary };
}

export async function getAdminMediaPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  return { media: await repoListMediaLibrary() };
}

export async function getAdminHomepagePageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  const [sections, mediaLibrary] = await Promise.all([
    repoListHomepageSectionsAdmin(),
    repoListMediaLibrary(),
  ]);
  return { sections, mediaLibrary };
}

export async function getAdminPagesData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  return { pages: await repoListPagesAdmin() };
}

export async function getAdminNavigationPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  const [items, categories, mediaLibrary] = await Promise.all([
    repoListNavigationAdmin(),
    repoListCategoriesWithAttributes(),
    repoListMediaLibrary(),
  ]);
  return { items, categories, mediaLibrary };
}

export async function getAdminTranslationsPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  return { items: await repoListTranslationBacklog() };
}

export async function getAdminMetalRatesPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  return { rates: await repoListMetalRatesHistory(60) };
}

export async function getAdminReviewsPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  const [reviews, settings] = await Promise.all([
    repoListReviewsAdmin(),
    repoGetSiteSettingsAdmin(),
  ]);
  return {
    reviews,
    googleBusinessProfileUrl: settings?.googleBusinessProfileUrl ?? null,
  };
}

export async function getAdminImportJobsPageData(
  sourceType: "csv_excel" | "authorized_external",
) {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  return { jobs: await repoListImportJobs(sourceType) };
}

export async function getAdminSeoPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  return { audit: await repoGetSeoAudit() };
}

export async function getAdminSettingsPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  const [settings, mediaLibrary] = await Promise.all([
    repoGetSiteSettingsAdmin(),
    repoListMediaLibrary(),
  ]);
  return { settings, mediaLibrary };
}

export async function getAdminSecurityPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  return { owner: ctx };
}

export async function getAdminLogsPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  return { logs: await repoListAuditLogs(200) };
}

export async function getAdminBackupsPageData() {
  const ctx = await assertAdminPageAccess();
  if (!ctx) return null;
  return { tableCounts: await repoGetBackupTableCounts() };
}

