import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminImportJobsClient } from "@/components/admin/AdminImportJobsClient";
import { getAdminImportJobsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminExternalImportPage() {
  const data = await getAdminImportJobsPageData("authorized_external");
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Authorized External Data Importer"
        description="SSRF-hardened importer strictly for permission-verified external feeds, staged exclusively as Drafts."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminImportJobsClient mode="external" jobs={data.jobs} />
      )}
    </div>
  );
}

