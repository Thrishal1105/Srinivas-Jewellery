import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminImportJobsClient } from "@/components/admin/AdminImportJobsClient";
import { getAdminImportJobsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminBulkImportPage() {
  const data = await getAdminImportJobsPageData("csv_excel");
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Bulk Product Import (CSV / Excel)"
        description="Download templates, track import_jobs status, and review draft staging reports before publishing."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminImportJobsClient mode="bulk" jobs={data.jobs} />
      )}
    </div>
  );
}

