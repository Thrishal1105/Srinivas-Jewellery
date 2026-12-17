import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminMediaManager } from "@/components/admin/AdminMediaManager";
import { getAdminMediaPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const data = await getAdminMediaPageData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Media Library"
        description="Browse assets, update bilingual alt text and permission provenance, enforce AI-showcase separation, and safely delete unreferenced items."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminMediaManager media={data.media} />
      )}
    </div>
  );
}

