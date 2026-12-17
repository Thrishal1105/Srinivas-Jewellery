import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminReviewsManager } from "@/components/admin/AdminReviewsManager";
import { getAdminReviewsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const data = await getAdminReviewsPageData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Customer Reviews"
        description="Manage genuine permission-verified customer reviews and Google Review links."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminReviewsManager
          reviews={data.reviews}
          googleBusinessProfileUrl={data.googleBusinessProfileUrl}
        />
      )}
    </div>
  );
}

