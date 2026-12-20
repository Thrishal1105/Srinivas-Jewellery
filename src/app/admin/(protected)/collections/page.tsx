import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminCollectionsManager } from "@/components/admin/AdminCollectionsManager";
import {
  AdminWorkspaceTabs,
  JEWELLERY_WORKSPACE_TABS,
} from "@/components/admin/AdminWorkspaceTabs";
import { getAdminCollectionsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminCollectionsPage() {
  const data = await getAdminCollectionsPageData();
  return (
    <div className="space-y-2">
      <AdminPageHeader
        title="Collections"
        description="Curate Bridal, Traditional, Festive, Modern and custom jewellery showcases."
      />
      <AdminWorkspaceTabs
        tabs={JEWELLERY_WORKSPACE_TABS}
        ariaLabel="Jewellery sections"
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Connect your database settings to manage collections." />
      ) : (
        <AdminCollectionsManager
          collections={data.collections}
          mediaLibrary={data.mediaLibrary}
        />
      )}
    </div>
  );
}

