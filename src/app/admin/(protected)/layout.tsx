import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSessionContext } from "@/lib/auth/guard";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const configured = isSupabaseConfigured();
  const session = await getAdminSessionContext();

  if (configured) {
    if (!session) {
      redirect("/admin/login");
    }
    if (!session.isOwner) {
      redirect("/admin/login?error=forbidden");
    }
    if (session.aal !== "aal2") {
      redirect("/admin/mfa-verify");
    }
  }

  return (
    <AdminShell
      ownerEmail={session?.email ?? null}
      isAal2Verified={Boolean(session?.isOwner && session.aal === "aal2")}
      isConfigured={configured}
    >
      {children}
    </AdminShell>
  );
}

