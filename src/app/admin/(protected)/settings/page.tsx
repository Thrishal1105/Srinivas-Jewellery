import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminSettingsManager } from "@/components/admin/AdminSettingsManager";
import { getAdminSettingsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const data = await getAdminSettingsPageData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Business Settings"
        description="Manage official business name, brand logo, WhatsApp enquiry number, Wanaparthy address, showroom hours, Google Maps, Google Reviews link, and toggles."
      />
      {!data || !data.settings ? (
        <AdminAlertBanner
          type="info"
          message="Supabase configuration or initial site_settings row required."
        />
      ) : (
        <AdminSettingsManager settings={data.settings} mediaLibrary={data.mediaLibrary} />
      )}
    </div>
  );
}

