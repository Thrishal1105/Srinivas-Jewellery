import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminImportJobsClient } from "@/components/admin/AdminImportJobsClient";
import { getAdminImportJobsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminBulkImportPage() {
  const data = await getAdminImportJobsPageData("csv_excel");
  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Bulk upload"
        description="Upload a CSV or Excel sheet to add many jewellery items as drafts for review before publishing."
        actions={
          <Link
            href="/admin/products"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E8E1D5] bg-white px-3.5 text-xs font-medium text-[#141210] hover:border-[#C5A059]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to jewellery</span>
          </Link>
        }
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Connect your database settings to use bulk upload." />
      ) : (
        <AdminImportJobsClient mode="bulk" jobs={data.jobs} />
      )}
    </div>
  );
}

