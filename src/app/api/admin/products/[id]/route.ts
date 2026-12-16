import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdminMutation } from "@/lib/auth/guard";
import { adminUpdateProductSchema } from "@/lib/validation/admin";
import { apiErrorJson } from "@/lib/validation/catalogue";
import {
  archiveAdminProductService,
  updateAdminProductService,
} from "@/server/services/admin-service";

const idSchema = z.string().uuid();

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await guardAdminMutation(request);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    if (!idSchema.safeParse(id).success) {
      return apiErrorJson(400, "VALIDATION_ERROR", "Invalid product UUID.");
    }

    const body = await request.json();
    const parsed = adminUpdateProductSchema.safeParse(body);
    if (!parsed.success) {
      return apiErrorJson(422, "VALIDATION_ERROR", "Invalid product update payload.", {
        issues: parsed.error.issues,
      });
    }

    const updated = await updateAdminProductService(
      auth.context.userId,
      id,
      parsed.data,
    );
    if (!updated) {
      return apiErrorJson(404, "NOT_FOUND", "Product not found.");
    }

    return NextResponse.json(
      { product: updated },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return apiErrorJson(500, "INTERNAL_ERROR", "Failed to update product.");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await guardAdminMutation(request);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    if (!idSchema.safeParse(id).success) {
      return apiErrorJson(400, "VALIDATION_ERROR", "Invalid product UUID.");
    }

    const archived = await archiveAdminProductService(auth.context.userId, id);
    if (!archived) {
      return apiErrorJson(404, "NOT_FOUND", "Product not found.");
    }

    return NextResponse.json(
      { archived },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return apiErrorJson(500, "INTERNAL_ERROR", "Failed to archive product.");
  }
}
