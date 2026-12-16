import { NextResponse } from "next/server";
import { guardAdminMutation } from "@/lib/auth/guard";
import { adminHomepagePatchSchema } from "@/lib/validation/admin";
import { apiErrorJson } from "@/lib/validation/catalogue";
import { updateAdminHomepageSectionsService } from "@/server/services/admin-service";

export async function PATCH(request: Request) {
  const auth = await guardAdminMutation(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = adminHomepagePatchSchema.safeParse(body);
    if (!parsed.success) {
      return apiErrorJson(422, "VALIDATION_ERROR", "Invalid homepage sections payload.", {
        issues: parsed.error.issues,
      });
    }

    await updateAdminHomepageSectionsService(auth.context.userId, parsed.data);
    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return apiErrorJson(500, "INTERNAL_ERROR", "Failed to update homepage sections.");
  }
}
