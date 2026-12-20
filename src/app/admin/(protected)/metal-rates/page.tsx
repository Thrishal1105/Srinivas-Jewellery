import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminMetalRatesManager } from "@/components/admin/AdminMetalRatesManager";
import { getAdminMetalRatesPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminMetalRatesPage() {
  const data = await getAdminMetalRatesPageData();
  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Metal rates"
        description="Update today's 22K (916) gold, 24K gold and silver rates per gram shown in your homepage announcement bar."
      />
      {!data ? (
        <AdminAlertBanner
          type="info"
          message="Connect your database settings to update metal rates."
        />
      ) : (
        <AdminMetalRatesManager rates={data.rates} />
      )}
    </div>
  );
}

