import { NextResponse } from "next/server";
import { apiErrorJson } from "@/lib/validation/catalogue";
import { listCategories } from "@/server/services/catalogue-service";

export async function GET() {
  try {
    const categories = await listCategories();
    return NextResponse.json(
      { items: categories },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      },
    );
  } catch {
    return apiErrorJson(500, "INTERNAL_ERROR", "Unable to retrieve categories.");
  }
}
