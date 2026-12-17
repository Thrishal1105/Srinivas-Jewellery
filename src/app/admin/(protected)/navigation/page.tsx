import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminNavigationManager } from "@/components/admin/AdminNavigationManager";
import { getAdminNavigationPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminNavigationPage() {
  const data = await getAdminNavigationPageData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Navigation & Mega Menu"
        description="Configure header, mega-menu category images, and footer navigation items in English and Telugu."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminNavigationManager
          items={data.items}
          categories={data.categories}
          mediaLibrary={data.mediaLibrary}
        />
      )}
    </div>
  );
}

