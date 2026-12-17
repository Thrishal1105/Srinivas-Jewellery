import { NextResponse } from "next/server";
import { guardAdminMutation } from "@/lib/auth/guard";
import { adminCreateProductSchema } from "@/lib/validation/admin";
import { apiErrorJson } from "@/lib/validation/catalogue";
import { createAdminProductService } from "@/server/services/admin-service";

export async function POST(request: Request) {
  const auth = await guardAdminMutation(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = adminCreateProductSchema.safeParse(body);
    if (!parsed.success) {
      return apiErrorJson(422, "VALIDATION_ERROR", "Invalid product payload.", {
        issues: parsed.error.issues,
      });
    }

    const created = await createAdminProductService(
      auth.context.userId,
      parsed.data,
    );
    return NextResponse.json(
      { product: created },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error(
      "[api/admin/products POST]",
      err && typeof err === "object" && "code" in err
        ? `${String((err as { code?: unknown }).code)}: ${String((err as { message?: unknown }).message ?? "")}`
        : err instanceof Error
          ? err.message
          : "unknown error",
    );
    return apiErrorJson(500, "INTERNAL_ERROR", "Failed to create product.");
  }
}
