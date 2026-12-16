import { NextResponse } from "next/server";
import { apiErrorJson } from "@/lib/validation/catalogue";
import { getLatestMetalRatesService } from "@/server/services/content-service";

export async function GET() {
  try {
    const rates = await getLatestMetalRatesService();
    return NextResponse.json(
      { items: rates },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch {
    return apiErrorJson(500, "INTERNAL_ERROR", "Unable to retrieve metal rates.");
  }
}
