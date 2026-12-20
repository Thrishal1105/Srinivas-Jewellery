import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminHomepageManager } from "@/components/admin/AdminHomepageManager";
import {
  AdminWorkspaceTabs,
  WEBSITE_CONTENT_TABS,
} from "@/components/admin/AdminWorkspaceTabs";
import { getAdminHomepagePageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminHomepagePage() {
  const data = await getAdminHomepagePageData();
  return (
    <div className="space-y-2">
      <AdminPageHeader
        title="Website content"
        description="Edit your homepage sections, reorder them, or hide any section from visitors."
        actions={
          <Link
            href="/en"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E8E1D5] bg-white px-3.5 text-xs font-medium text-[#141210] hover:border-[#C5A059]"
          >
            <span>Preview homepage</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />
      <AdminWorkspaceTabs
        tabs={WEBSITE_CONTENT_TABS}
        ariaLabel="Website content sections"
      />
      {!data ? (
        <AdminAlertBanner
          type="info"
          message="Connect your database settings to edit homepage sections."
        />
      ) : (
        <AdminHomepageManager sections={data.sections} mediaLibrary={data.mediaLibrary} />
      )}
    </div>
  );
}

