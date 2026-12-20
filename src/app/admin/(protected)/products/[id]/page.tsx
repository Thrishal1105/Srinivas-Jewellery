import { notFound } from "next/navigation";
import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminProductForm } from "@/components/admin/AdminProductForm";
import { getAdminProductFormData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getAdminProductFormData(id);

  if (!data) {
    return (
      <div className="space-y-6">
        <AdminPageHeader title="Edit Product" />
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      </div>
    );
  }

  if (!data.product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={data.product.translations.en.title || data.product.sku}
        description={`Update photos, details, Telugu text and availability (${data.product.sku}).`}
      />
      <AdminProductForm
        initialProduct={data.product}
        materials={data.materials}
        categories={data.categories}
        collections={data.collections}
        mediaLibrary={data.mediaLibrary}
      />
    </div>
  );
}

