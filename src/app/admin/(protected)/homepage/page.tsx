import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminHomepageManager } from "@/components/admin/AdminHomepageManager";
import { getAdminHomepagePageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminHomepagePage() {
  const data = await getAdminHomepagePageData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Homepage Sections"
        description="Edit copy, assign banners/videos, reorder, and toggle visibility of predefined homepage sections (Sections 3–14)."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminHomepageManager sections={data.sections} mediaLibrary={data.mediaLibrary} />
      )}
    </div>
  );
}

