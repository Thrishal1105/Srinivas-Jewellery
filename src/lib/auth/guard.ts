import "server-only";
import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminSessionContext {
  userId: string;
  email: string;
  isOwner: boolean;
  aal: "aal1" | "aal2" | null;
  nextLevel: "aal1" | "aal2" | null;
}

export type OwnerAuthResult =
  | { ok: true; context: AdminSessionContext }
  | {
      ok: false;
      status: 401 | 403 | 503;
      code: "SUPABASE_UNCONFIGURED" | "UNAUTHORIZED" | "FORBIDDEN" | "MFA_REQUIRED";
      message: string;
    };

export async function getAdminSessionContext(): Promise<AdminSessionContext | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const [{ data: aalData }, { data: profile }] = await Promise.all([
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
    supabase
      .from("profiles")
      .select("id, email, is_owner")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  return {
    userId: user.id,
    email: profile?.email ?? user.email ?? "",
    isOwner: Boolean(profile?.is_owner),
    aal: (aalData?.currentLevel as "aal1" | "aal2" | null) ?? null,
    nextLevel: (aalData?.nextLevel as "aal1" | "aal2" | null) ?? null,
  };
}

export async function requireVerifiedOwner(): Promise<OwnerAuthResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      status: 503,
      code: "SUPABASE_UNCONFIGURED",
      message: "Supabase authentication is not configured.",
    };
  }

  const ctx = await getAdminSessionContext();
  if (!ctx) {
    return {
      ok: false,
      status: 401,
      code: "UNAUTHORIZED",
      message: "Authentication required.",
    };
  }

  if (!ctx.isOwner) {
    return {
      ok: false,
      status: 403,
      code: "FORBIDDEN",
      message: "Owner privileges required.",
    };
  }

  if (ctx.aal !== "aal2") {
    return {
      ok: false,
      status: 403,
      code: "MFA_REQUIRED",
      message: "TOTP multi-factor authentication (AAL2) is required.",
    };
  }

  return { ok: true, context: ctx };
}

export function verifyAdminCsrfOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) {
    return process.env.NODE_ENV === "test";
  }
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}

export function authErrorResponse(result: Exclude<OwnerAuthResult, { ok: true }>) {
  return NextResponse.json(
    {
      error: {
        code: result.code,
        message: result.message,
      },
    },
    { status: result.status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function guardAdminMutation(request: Request): Promise<
  | { ok: true; context: AdminSessionContext }
  | { ok: false; response: NextResponse }
> {
  if (!verifyAdminCsrfOrigin(request)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: "CSRF_FORBIDDEN",
            message: "Invalid request origin.",
          },
        },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }

  const auth = await requireVerifiedOwner();
  if (!auth.ok) {
    return { ok: false, response: authErrorResponse(auth) };
  }
  return { ok: true, context: auth.context };
}
