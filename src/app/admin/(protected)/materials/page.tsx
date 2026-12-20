import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminMaterialsManager } from "@/components/admin/AdminMaterialsManager";
import {
  AdminWorkspaceTabs,
  JEWELLERY_WORKSPACE_TABS,
} from "@/components/admin/AdminWorkspaceTabs";
import { getAdminMaterialsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminMaterialsPage() {
  const data = await getAdminMaterialsPageData();
  return (
    <div className="space-y-2">
      <AdminPageHeader
        title="Materials"
        description="Manage Gold, Silver, Platinum, Diamond and Artificial jewellery sections and cover photos."
      />
      <AdminWorkspaceTabs
        tabs={JEWELLERY_WORKSPACE_TABS}
        ariaLabel="Jewellery sections"
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Connect your database settings to manage materials." />
      ) : (
        <AdminMaterialsManager materials={data.materials} mediaLibrary={data.mediaLibrary} />
      )}
    </div>
  );
}

