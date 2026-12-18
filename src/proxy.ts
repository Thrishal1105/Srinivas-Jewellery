import createMiddleware from "next-intl/middleware";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { isSupabaseConfigured } from "./lib/supabase/config";

const handleI18nRouting = createMiddleware(routing);

const ADMIN_PUBLIC_PATHS = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/mfa-verify",
  "/admin/auth/callback",
  "/admin/auth/complete",
]);

function adminRedirect(url: URL): NextResponse {
  const res = NextResponse.redirect(url);
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

async function handleAdminRoute(request: NextRequest): Promise<NextResponse> {
  const pathname = request.nextUrl.pathname;
  const response = NextResponse.next({ request });
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");

  if (!isSupabaseConfigured()) {
    // Allow placeholder/login view in offline test environments without Supabase keys
    return response;
  }

  if (pathname === "/admin/auth/callback" || pathname === "/admin/auth/complete") {
    return response;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim();

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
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

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthPage = ADMIN_PUBLIC_PATHS.has(pathname);

  if (!user) {
    if (isAuthPage) {
      return response;
    }
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    return adminRedirect(loginUrl);
  }

  // Always verify owner profile before allowing MFA verification or password reset at AAL1
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_owner")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.is_owner) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.searchParams.set("error", "forbidden");
    return adminRedirect(loginUrl);
  }

  const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const isAal2 = aalData?.currentLevel === "aal2";

  if (!isAal2) {
    if (pathname === "/admin/mfa-verify" || pathname === "/admin/reset-password") {
      return response;
    }
    const mfaUrl = request.nextUrl.clone();
    mfaUrl.pathname = "/admin/mfa-verify";
    return adminRedirect(mfaUrl);
  }

  if (isAuthPage) {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = "/admin";
    adminUrl.search = "";
    return adminRedirect(adminUrl);
  }

  return response;
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith("/admin")) {
    return handleAdminRoute(request);
  }

  const isPreviewQuery = request.nextUrl.searchParams.get("preview") === "1";
  const previewProductMatch = pathname.match(/^\/(en|te)\/product\/([^/]+)$/);
  if (isPreviewQuery && previewProductMatch) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/${previewProductMatch[1]}/preview/${previewProductMatch[2]}`;
    rewriteUrl.searchParams.delete("preview");
    const rewriteRes = NextResponse.rewrite(rewriteUrl);
    rewriteRes.headers.set("X-Robots-Tag", "noindex, nofollow");
    rewriteRes.headers.set("Cache-Control", "no-store");
    return rewriteRes;
  }

  const res = handleI18nRouting(request);
  if (isPreviewQuery || /^\/(en|te)\/preview(\/|$)/.test(pathname)) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
  }
  return res;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
