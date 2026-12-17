import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminCollectionsManager } from "@/components/admin/AdminCollectionsManager";
import { getAdminCollectionsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminCollectionsPage() {
  const data = await getAdminCollectionsPageData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Collection Management"
        description="Configure Bridal, Traditional, Festive, Modern, and custom showcase collections with banners and pre-rendered promo videos."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminCollectionsManager
          collections={data.collections}
          mediaLibrary={data.mediaLibrary}
        />
      )}
    </div>
  );
}

