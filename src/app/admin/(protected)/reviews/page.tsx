import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminReviewsManager } from "@/components/admin/AdminReviewsManager";
import {
  AdminWorkspaceTabs,
  WEBSITE_CONTENT_TABS,
} from "@/components/admin/AdminWorkspaceTabs";
import { getAdminReviewsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const data = await getAdminReviewsPageData();
  return (
    <div className="space-y-2">
      <AdminPageHeader
        title="Customer reviews"
        description="Publish genuine customer feedback and link your Google review page."
      />
      <AdminWorkspaceTabs
        tabs={WEBSITE_CONTENT_TABS}
        ariaLabel="Website content sections"
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Connect your database settings to manage reviews." />
      ) : (
        <AdminReviewsManager
          reviews={data.reviews}
          googleBusinessProfileUrl={data.googleBusinessProfileUrl}
        />
      )}
    </div>
  );
}

