import { NextResponse } from "next/server";
import { authErrorResponse, requireVerifiedOwner } from "@/lib/auth/guard";
import { repoGetDashboardStats } from "@/server/repositories/admin-repository";

export async function GET() {
  const auth = await requireVerifiedOwner();
  if (!auth.ok) {
    return authErrorResponse(auth);
  }

  try {
    const stats = await repoGetDashboardStats();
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
        ga4: {
          connected: false,
          integrationPhase: 5,
          message:
            "Google Analytics 4 Data API telemetry activates in Phase 5 once GA4 credentials are configured.",
        },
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

