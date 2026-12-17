import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminAuditLogsTable } from "@/components/admin/AdminAuditLogsTable";
import { getAdminLogsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminLogsPage() {
  const data = await getAdminLogsPageData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Activity & Audit Logs"
        description="Immutable chronological record of owner mutations across products, metal rates, homepage, CMS pages, and settings."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminAuditLogsTable logs={data.logs} />
      )}
    </div>
  );
}

