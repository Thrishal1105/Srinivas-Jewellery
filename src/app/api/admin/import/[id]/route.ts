import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireVerifiedOwner } from "@/lib/auth/guard";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { apiErrorJson } from "@/lib/validation/catalogue";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireVerifiedOwner();
  if (!auth.ok) return authErrorResponse(auth);

  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return apiErrorJson(400, "VALIDATION_ERROR", "Invalid import job ID.");
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("import_jobs")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return apiErrorJson(500, "INTERNAL_ERROR", "Unable to fetch import job.");
  }
  if (!data) {
    return apiErrorJson(404, "NOT_FOUND", "Import job not found.");
  }

  return NextResponse.json(
    { job: data },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
