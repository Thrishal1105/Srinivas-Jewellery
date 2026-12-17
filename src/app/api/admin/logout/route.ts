import { NextResponse } from "next/server";
import { verifyAdminCsrfOrigin } from "@/lib/auth/guard";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!verifyAdminCsrfOrigin(request)) {
    return NextResponse.json(
      {
        error: {
          code: "CSRF_FORBIDDEN",
          message: "Invalid request origin.",
        },
      },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut({ scope: "local" });
  }

  return NextResponse.json(
    { signedOut: true },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
