"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function AdminSignOutButton() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      disabled={signingOut}
      onClick={handleSignOut}
      className="text-xs"
    >
      {signingOut ? "Signing out..." : "Sign Out"}
    </Button>
  );
}
