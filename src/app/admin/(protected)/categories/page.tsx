import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminCategoriesManager } from "@/components/admin/AdminCategoriesManager";
import { getAdminCategoriesPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const data = await getAdminCategoriesPageData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Categories & Dynamic Specifications"
        description="Manage jewellery categories, mega-menu thumbnail images, SEO metadata, and dynamic attribute bindings."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminCategoriesManager
          categories={data.categories}
          attributes={data.attributes}
          mediaLibrary={data.mediaLibrary}
        />
      )}
    </div>
  );
}

