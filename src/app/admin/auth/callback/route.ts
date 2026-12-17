import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";
import { getSupabasePublicConfig, isSupabaseConfigured } from "@/lib/supabase/config";

const ALLOWED_ADMIN_NEXT_PATHS = new Set([
  "/admin",
  "/admin/reset-password",
  "/admin/mfa-verify",
  "/admin/login",
]);

function isTrustedOrigin(originCandidate: string, request: NextRequest): boolean {
  try {
    const parsed = new URL(originCandidate);
    const configuredSite = process.env.NEXT_PUBLIC_SITE_URL?.trim();
    if (configuredSite) {
      const siteOrigin = new URL(configuredSite).origin;
      if (parsed.origin === siteOrigin) return true;
    }
    if (parsed.origin === request.nextUrl.origin) {
      return true;
    }
    if (
      process.env.NODE_ENV !== "production" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") &&
      (parsed.protocol === "http:" || parsed.protocol === "https:")
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function getRequestOrigin(request: NextRequest): string {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto =
    request.headers.get("x-forwarded-proto") ??
    request.nextUrl.protocol.replace(":", "");
  if (host && /^[a-z0-9.-]+(:[0-9]{1,5})?$/i.test(host)) {
    const candidate = `${proto}://${host}`;
    if (isTrustedOrigin(candidate, request)) {
      return candidate;
    }
  }
  const configuredSite = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configuredSite) {
    try {
      return new URL(configuredSite).origin;
    } catch {
      // Fallback to Next request origin
    }
  }
  return request.nextUrl.origin;
}

function makeNoIndexRedirect(target: URL): NextResponse {
  const res = NextResponse.redirect(target);
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = getRequestOrigin(request);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const authError = searchParams.get("error") ?? searchParams.get("error_code");
  const rawNext = searchParams.get("next") ?? "/admin/reset-password";
  const nextPath = ALLOWED_ADMIN_NEXT_PATHS.has(rawNext)
    ? rawNext
    : "/admin/reset-password";

  if (!isSupabaseConfigured()) {
    return makeNoIndexRedirect(new URL("/admin/login", origin));
  }

  if (authError) {
    const errUrl = new URL("/admin/login", origin);
    errUrl.searchParams.set(
      "error",
      authError.includes("expired") ? "recovery_expired" : "recovery_invalid",
    );
    return makeNoIndexRedirect(errUrl);
  }

  // If neither PKCE code nor token_hash is in the query string, Supabase may have attached
  // an implicit #access_token=...&type=recovery hash fragment that only the browser can read.
  if (!code && !(tokenHash && type)) {
    return makeNoIndexRedirect(new URL("/admin/auth/complete", origin));
  }

  const response = makeNoIndexRedirect(new URL(nextPath, origin));
  const { url, anonKey } = getSupabasePublicConfig();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  let exchangeError: { code?: string; message?: string } | null = null;
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    exchangeError = error;
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    exchangeError = error;
  }

  if (exchangeError) {
    const errUrl = new URL("/admin/login", origin);
    const isExpired =
      exchangeError.code === "otp_expired" ||
      (exchangeError.message ?? "").toLowerCase().includes("expired");
    errUrl.searchParams.set(
      "error",
      isExpired ? "recovery_expired" : "recovery_invalid",
    );
    return makeNoIndexRedirect(errUrl);
  }

  // Confirm the signed-in account is the authorized owner before allowing /admin/reset-password
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    const errUrl = new URL("/admin/login", origin);
    errUrl.searchParams.set("error", "recovery_invalid");
    return makeNoIndexRedirect(errUrl);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_owner")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.is_owner) {
    await supabase.auth.signOut({ scope: "local" });
    const forbiddenUrl = new URL("/admin/login", origin);
    forbiddenUrl.searchParams.set("error", "forbidden");
    const forbiddenRes = makeNoIndexRedirect(forbiddenUrl);
    for (const c of response.cookies.getAll()) {
      forbiddenRes.cookies.set(c);
    }
    return forbiddenRes;
  }

  return response;
}
