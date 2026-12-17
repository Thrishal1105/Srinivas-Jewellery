import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminSeoManager } from "@/components/admin/AdminSeoManager";
import { getAdminSeoPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const data = await getAdminSeoPageData();
  const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="SEO & Redirects"
        description="Audit missing product/category SEO fields and media alt text, verify pre-production noindex status, and manage 301/308 slug redirects."
      />
      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <AdminSeoManager audit={data.audit} allowIndexing={allowIndexing} />
      )}
    </div>
  );
}

