import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminMaterialsManager } from "@/components/admin/AdminMaterialsManager";
import { getAdminMaterialsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminMaterialsPage() {
  const data = await getAdminMaterialsPageData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Material Management"
        description="Manage Gold, Silver, Platinum, Diamond, and Artificial Jewellery labels, descriptions, cover visuals, and display order."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminMaterialsManager materials={data.materials} mediaLibrary={data.mediaLibrary} />
      )}
    </div>
  );
}

