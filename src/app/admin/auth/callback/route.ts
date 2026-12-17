import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_ADMIN_NEXT_PATHS = new Set([
  "/admin",
  "/admin/reset-password",
  "/admin/mfa-verify",
  "/admin/login",
]);

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const rawNext = searchParams.get("next") ?? "/admin/reset-password";
  const nextPath = ALLOWED_ADMIN_NEXT_PATHS.has(rawNext)
    ? rawNext
    : "/admin/reset-password";

  const response = NextResponse.redirect(new URL(nextPath, origin));
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(new URL("/admin/login", origin));
  }

  const supabase = await createSupabaseServerClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return response;
    }
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      return response;
    }
  }

  const errorUrl = new URL("/admin/login", origin);
  errorUrl.searchParams.set("error", "recovery_invalid");
  const errRes = NextResponse.redirect(errorUrl);
  errRes.headers.set("X-Robots-Tag", "noindex, nofollow");
  errRes.headers.set("Cache-Control", "no-store");
  return errRes;
}
