import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminNavigationManager } from "@/components/admin/AdminNavigationManager";
import {
  AdminWorkspaceTabs,
  WEBSITE_CONTENT_TABS,
} from "@/components/admin/AdminWorkspaceTabs";
import { getAdminNavigationPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminNavigationPage() {
  const data = await getAdminNavigationPageData();
  return (
    <div className="space-y-2">
      <AdminPageHeader
        title="Menu"
        description="Manage the links and category thumbnails shown in your website header and footer."
      />
      <AdminWorkspaceTabs
        tabs={WEBSITE_CONTENT_TABS}
        ariaLabel="Website content sections"
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Connect your database settings to edit your menu." />
      ) : (
        <AdminNavigationManager
          items={data.items}
          categories={data.categories}
          mediaLibrary={data.mediaLibrary}
        />
      )}
    </div>
  );
}

