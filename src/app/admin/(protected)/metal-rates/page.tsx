import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminMetalRatesManager } from "@/components/admin/AdminMetalRatesManager";
import { getAdminMetalRatesPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminMetalRatesPage() {
  const data = await getAdminMetalRatesPageData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Metal Rate Management"
        description="Publish daily manual 22K (916) Gold, 24K Gold, and Silver rates per gram (INR) for the homepage announcement bar."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminMetalRatesManager rates={data.rates} />
      )}
    </div>
  );
}

