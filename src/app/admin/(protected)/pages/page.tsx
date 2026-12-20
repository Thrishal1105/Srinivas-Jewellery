import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminPagesManager } from "@/components/admin/AdminPagesManager";
import {
  AdminWorkspaceTabs,
  WEBSITE_CONTENT_TABS,
} from "@/components/admin/AdminWorkspaceTabs";
import { getAdminPagesData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminPagesRoute() {
  const data = await getAdminPagesData();
  return (
    <div className="space-y-2">
      <AdminPageHeader
        title="Website pages"
        description="Update About us, Services, Contact us, Privacy policy and Terms in English and Telugu."
      />
      <AdminWorkspaceTabs
        tabs={WEBSITE_CONTENT_TABS}
        ariaLabel="Website content sections"
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Connect your database settings to edit website pages." />
      ) : (
        <AdminPagesManager pages={data.pages} />
      )}
    </div>
  );
}

