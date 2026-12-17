import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminTranslationsManager } from "@/components/admin/AdminTranslationsManager";
import { getAdminTranslationsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminTranslationsPage() {
  const data = await getAdminTranslationsPageData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Translation Management (EN -> TE)"
        description="Review missing or unapproved Telugu copy across products, materials, categories, collections, sections, and pages."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminTranslationsManager items={data.items} />
      )}
    </div>
  );
}

