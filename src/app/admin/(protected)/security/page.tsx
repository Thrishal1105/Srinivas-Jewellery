import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminSecurityManager } from "@/components/admin/AdminSecurityManager";
import { getAdminSecurityPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminSecurityPage() {
  const data = await getAdminSecurityPageData();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Admin Security & MFA"
        description="Single-owner session details, verified TOTP authenticator factors, and owner password rotation."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminSecurityManager ownerEmail={data.owner.email} ownerId={data.owner.userId} />
      )}
    </div>
  );
}

