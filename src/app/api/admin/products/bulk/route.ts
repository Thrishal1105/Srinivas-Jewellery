import { NextResponse } from "next/server";
import { guardAdminMutation } from "@/lib/auth/guard";
import { adminBulkProductsSchema } from "@/lib/validation/admin";
import { apiErrorJson } from "@/lib/validation/catalogue";
import { bulkAdminProductsService } from "@/server/services/admin-service";

export async function POST(request: Request) {
  const auth = await guardAdminMutation(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = adminBulkProductsSchema.safeParse(body);
    if (!parsed.success) {
      return apiErrorJson(422, "VALIDATION_ERROR", "Invalid bulk action payload.", {
        issues: parsed.error.issues,
      });
    }

    const result = await bulkAdminProductsService(auth.context.userId, parsed.data);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return apiErrorJson(500, "INTERNAL_ERROR", "Failed to execute bulk product update.");
  }
}

