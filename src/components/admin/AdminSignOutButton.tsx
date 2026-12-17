"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";

export function AdminSignOutButton() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createSupabaseBrowserClient();
        await supabase.auth.signOut({ scope: "local" });
      }
      await fetch("/api/admin/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outlineDark"
      size="sm"
      disabled={signingOut}
      onClick={handleSignOut}
      className="border-stone-300 bg-white font-semibold text-stone-900 hover:bg-stone-100 hover:text-stone-950"
    >
      {signingOut ? "Signing out..." : "Sign Out"}
    </Button>
  );
}
