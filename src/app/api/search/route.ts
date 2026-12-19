import { NextResponse } from "next/server";
import {
  checkDistributedRateLimit,
  getClientIpFromRequest,
} from "@/lib/rate-limit";
import {
  apiErrorJson,
  hasForbiddenPriceParam,
  publicSearchQuerySchema,
} from "@/lib/validation/catalogue";
import { mapProductToPublicCardDto } from "@/server/mappers/public-product-dto";
import {
  listCategories,
  listMaterials,
  queryCatalogueService,
} from "@/server/services/catalogue-service";

export async function GET(request: Request) {
  try {
    const ip = getClientIpFromRequest(request);
    const rate = await checkDistributedRateLimit({
      key: `api-search:${ip}`,
      limit: 60,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many search requests. Please retry shortly.",
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const { searchParams } = new URL(request.url);
    if (hasForbiddenPriceParam(searchParams)) {
      return apiErrorJson(
        400,
        "VALIDATION_ERROR",
        "Price filtering and price sorting are not supported.",
      );
    }

    const raw = Object.fromEntries(searchParams.entries());
    const parsed = publicSearchQuerySchema.safeParse(raw);
    if (!parsed.success) {
      return apiErrorJson(400, "VALIDATION_ERROR", "Invalid search parameters.", {
        issues: parsed.error.issues,
      });
    }

    const q = parsed.data;
    const [materials, categories, result] = await Promise.all([
      listMaterials(),
      listCategories(),
      queryCatalogueService({
        locale: q.locale,
        q: q.q,
        material: q.material,
        category: q.category,
        collection: q.collection,
        purity: q.purity,
        weightMin: q.weightMin,
        weightMax: q.weightMax,
        occasion: q.occasion,
        availability: q.availability,
        sort: q.sort,
        page: q.page,
        limit: q.limit,
      }),
    ]);

    const materialMap = new Map(materials.map((m) => [m.slug, m]));
    const categoryMap = new Map(categories.map((c) => [c.slug, c]));

    return NextResponse.json(
      {
        items: result.items.map((p) =>
          mapProductToPublicCardDto(p, q.locale, materialMap, categoryMap),
        ),
        rawItems: result.items,
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          hasMore: result.hasMore,
        },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
        },
      },
    );
  } catch {
    return apiErrorJson(500, "INTERNAL_ERROR", "Search request failed.");
  }
}
