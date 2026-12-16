import { NextResponse } from "next/server";
import { guardAdminMutation } from "@/lib/auth/guard";
import { adminSettingsPatchSchema } from "@/lib/validation/admin";
import { apiErrorJson } from "@/lib/validation/catalogue";
import { updateAdminSiteSettingsService } from "@/server/services/admin-service";

export async function PATCH(request: Request) {
  const auth = await guardAdminMutation(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = adminSettingsPatchSchema.safeParse(body);
    if (!parsed.success) {
      return apiErrorJson(422, "VALIDATION_ERROR", "Invalid settings payload.", {
        issues: parsed.error.issues,
      });
    }

    const settings = await updateAdminSiteSettingsService(
      auth.context.userId,
      parsed.data,
    );
    return NextResponse.json(
      { settings },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return apiErrorJson(500, "INTERNAL_ERROR", "Failed to update site settings.");
  }
}
