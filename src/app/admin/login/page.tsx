import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

function mapLoginQueryError(code?: string): string | null {
  if (code === "recovery_expired") {
    return "Your recovery link has expired or was already used. Request a fresh recovery email.";
  }
  if (code === "recovery_invalid") {
    return "Recovery verification failed. Open the latest recovery email in the same browser or request a new link.";
  }
  if (code === "forbidden") {
    return "This portal is restricted to the authorized business owner.";
  }
  return null;
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return <AdminLoginForm initialError={mapLoginQueryError(error)} />;
}
