import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminPagesManager } from "@/components/admin/AdminPagesManager";
import { getAdminPagesData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminPagesRoute() {
  const data = await getAdminPagesData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Page Management"
        description="Edit English and Telugu copy, SEO fields, and structured content for About Us, Services, Contact Us, Privacy Policy, and Terms."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminPagesManager pages={data.pages} />
      )}
    </div>
  );
}

