import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminCategoriesManager } from "@/components/admin/AdminCategoriesManager";
import {
  AdminWorkspaceTabs,
  JEWELLERY_WORKSPACE_TABS,
} from "@/components/admin/AdminWorkspaceTabs";
import { getAdminCategoriesPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const data = await getAdminCategoriesPageData();
  return (
    <div className="space-y-2">
      <AdminPageHeader
        title="Categories"
        description="Organise jewellery categories, menu thumbnails and category details."
      />
      <AdminWorkspaceTabs
        tabs={JEWELLERY_WORKSPACE_TABS}
        ariaLabel="Jewellery sections"
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Connect your database settings to manage categories." />
      ) : (
        <AdminCategoriesManager
          categories={data.categories}
          attributes={data.attributes}
          mediaLibrary={data.mediaLibrary}
        />
      )}
    </div>
  );
}

