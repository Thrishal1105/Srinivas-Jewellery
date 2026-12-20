import Link from "next/link";
import { Plus, Upload } from "lucide-react";
import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminProductsTable } from "@/components/admin/AdminProductsTable";
import {
  AdminWorkspaceTabs,
  JEWELLERY_WORKSPACE_TABS,
} from "@/components/admin/AdminWorkspaceTabs";
import { getAdminProductsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [data, sp] = await Promise.all([getAdminProductsPageData(), searchParams]);
  const rawStatus = typeof sp.status === "string" ? sp.status : "active";
  const initialStatus = ["active", "published", "draft", "archived", "all"].includes(rawStatus)
    ? rawStatus
    : "active";

  return (
    <div className="space-y-2">
      <AdminPageHeader
        title="Jewellery"
        description="Browse, add and update the jewellery shown on your website."
        actions={
          <>
            <Link
              href="/admin/imports/bulk"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E8E1D5] bg-white px-3.5 text-xs font-medium text-[#141210] transition-colors hover:border-[#C5A059]"
            >
              <Upload className="h-3.5 w-3.5 text-[#8A6520]" aria-hidden="true" />
              <span>Bulk upload</span>
            </Link>
            <Link
              href="/admin/products/new"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#141210] px-4 text-xs font-semibold text-[#FAF7F0] transition-colors hover:bg-[#2A241E]"
            >
              <Plus className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
              <span>Add jewellery</span>
            </Link>
          </>
        }
      />

      <AdminWorkspaceTabs
        tabs={JEWELLERY_WORKSPACE_TABS}
        ariaLabel="Jewellery sections"
      />

      {!data ? (
        <AdminAlertBanner
          type="info"
          message="Connect your database settings to manage your jewellery catalogue."
        />
      ) : (
        <AdminProductsTable
          products={data.products}
          materials={data.materials}
          categories={data.categories}
          collections={data.collections}
          initialStatusFilter={initialStatus}
        />
      )}
    </div>
  );
}

