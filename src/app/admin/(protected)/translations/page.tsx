import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminTranslationsManager } from "@/components/admin/AdminTranslationsManager";
import {
  AdminWorkspaceTabs,
  WEBSITE_CONTENT_TABS,
} from "@/components/admin/AdminWorkspaceTabs";
import { getAdminTranslationsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminTranslationsPage() {
  const data = await getAdminTranslationsPageData();
  return (
    <div className="space-y-2">
      <AdminPageHeader
        title="Translations"
        description="Review Telugu text that needs approval before appearing on the Telugu website."
      />
      <AdminWorkspaceTabs
        tabs={WEBSITE_CONTENT_TABS}
        ariaLabel="Website content sections"
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Connect your database settings to review translations." />
      ) : (
        <AdminTranslationsManager items={data.items} />
      )}
    </div>
  );
}

