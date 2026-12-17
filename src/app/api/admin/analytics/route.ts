import { NextResponse } from "next/server";
import { authErrorResponse, requireVerifiedOwner } from "@/lib/auth/guard";
import { getGa4TelemetryReport } from "@/lib/analytics/ga4-data";
import { repoGetDashboardStats } from "@/server/repositories/admin-repository";

export async function GET() {
  const auth = await requireVerifiedOwner();
  if (!auth.ok) {
    return authErrorResponse(auth);
  }

  try {
    const [stats, ga4] = await Promise.all([
      repoGetDashboardStats(),
      getGa4TelemetryReport(),
    ]);

    return NextResponse.json(
      {
        inventory: {
          totalProducts: stats.totalProducts,
          publishedProducts: stats.publishedProducts,
          draftProducts: stats.draftProducts,
          archivedProducts: stats.archivedProducts,
          inStockCount: stats.inStockCount,
          outOfStockCount: stats.outOfStockCount,
          madeToOrderCount: stats.madeToOrderCount,
          categoriesCount: stats.categoriesCount,
          collectionsCount: stats.collectionsCount,
          missingTeluguProducts: stats.missingTeluguProducts,
        },
        ga4,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Unable to load admin analytics." } },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
