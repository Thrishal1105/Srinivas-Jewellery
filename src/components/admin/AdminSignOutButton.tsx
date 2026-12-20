"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";

export function AdminSignOutButton({
  variant = "button",
}: {
  variant?: "button" | "sidebar";
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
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

  if (variant === "sidebar") {
    return (
      <button
        type="button"
        disabled={signingOut}
        onClick={handleSignOut}
        className="flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-sm font-medium text-[#4A433D] transition-colors hover:bg-[#FAF7F0] hover:text-[#141210] disabled:opacity-60"
      >
        <LogOut className="h-[18px] w-[18px] shrink-0 text-[#6B6157]" aria-hidden="true" />
        <span>{signingOut ? "Signing out..." : "Sign out"}</span>
      </button>
    );
  }

  return (
    <Button
      type="button"
      variant="outlineDark"
      size="sm"
      disabled={signingOut}
      onClick={handleSignOut}
      className="border-[#E8E1D5] bg-white font-semibold text-[#141210] hover:bg-[#F3ECE0]"
    >
      {signingOut ? "Signing out..." : "Sign out"}
    </Button>
  );
}
