import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminProductForm } from "@/components/admin/AdminProductForm";
import { getAdminProductFormData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  const data = await getAdminProductFormData();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Add New Jewellery Product"
        description="New items stage as Draft by default unless explicitly published with at least 1 image."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminProductForm
          materials={data.materials}
          categories={data.categories}
          collections={data.collections}
          mediaLibrary={data.mediaLibrary}
        />
      )}
    </div>
  );
}

