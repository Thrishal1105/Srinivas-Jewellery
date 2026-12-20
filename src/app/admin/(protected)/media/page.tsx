import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminMediaManager } from "@/components/admin/AdminMediaManager";
import { getAdminMediaPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const data = await getAdminMediaPageData();
  return (
    <div className="space-y-2">
      <AdminPageHeader
        title="Media library"
        description="Upload, replace and organise the photos and videos on your website."
      />
      {!data ? (
        <AdminAlertBanner
          type="info"
          message="Connect your database settings to view and upload photos."
        />
      ) : (
        <AdminMediaManager media={data.media} />
      )}
    </div>
  );
}

