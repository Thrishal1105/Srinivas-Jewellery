import Link from "next/link";
import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminProductsTable } from "@/components/admin/AdminProductsTable";
import { getAdminProductsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const data = await getAdminProductsPageData();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Product Management"
        description="Search, filter, preview (?preview=1), publish, archive, restore, and manage bilingual product specifications. Zero product prices are stored or displayed."
        actions={
          <Link
            href="/admin/products/new"
            className="inline-flex h-9 items-center rounded-md bg-stone-900 px-3.5 text-xs font-semibold text-white hover:bg-stone-800"
          >
            + New Product
          </Link>
        }
      />

      {!data ? (
        <AdminAlertBanner
          type="info"
          message="Connect Supabase environment keys to manage live catalogue products."
        />
      ) : (
        <AdminProductsTable
          products={data.products}
          materials={data.materials}
          categories={data.categories}
          collections={data.collections}
        />
      )}
    </div>
  );
}

