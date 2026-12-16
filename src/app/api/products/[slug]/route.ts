import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorJson } from "@/lib/validation/catalogue";
import {
  getRelatedProductsService,
  resolveProductDetailService,
} from "@/server/services/catalogue-service";

const querySchema = z.object({
  locale: z.enum(["en", "te"]).default("en"),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(request.url);
    const parsed = querySchema.safeParse({
      locale: searchParams.get("locale") ?? "en",
    });

    if (!parsed.success) {
      return apiErrorJson(400, "VALIDATION_ERROR", "Invalid locale parameter.");
    }

    const resolved = await resolveProductDetailService(slug, { preview: false });
    if (resolved.kind !== "found") {
      return apiErrorJson(404, "NOT_FOUND", "Product not found.");
    }

    const related = await getRelatedProductsService(resolved.product, 4);
    return NextResponse.json(
      {
        product: resolved.product,
        related,
        locale: parsed.data.locale,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch {
    return apiErrorJson(500, "INTERNAL_ERROR", "Unable to retrieve product.");
  }
}
