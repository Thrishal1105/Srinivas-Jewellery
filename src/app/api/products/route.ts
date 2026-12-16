import { NextResponse } from "next/server";
import {
  apiErrorJson,
  hasForbiddenPriceParam,
  publicProductsQuerySchema,
} from "@/lib/validation/catalogue";
import { mapProductToPublicCardDto } from "@/server/mappers/public-product-dto";
import {
  getProductsByIdsService,
  listCategories,
  listMaterials,
  queryCatalogueService,
} from "@/server/services/catalogue-service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    if (hasForbiddenPriceParam(searchParams)) {
      return apiErrorJson(
        400,
        "VALIDATION_ERROR",
        "Price filtering and price sorting are not supported.",
      );
    }

    const raw = Object.fromEntries(searchParams.entries());
    const parsed = publicProductsQuerySchema.safeParse(raw);
    if (!parsed.success) {
      return apiErrorJson(400, "VALIDATION_ERROR", "Invalid catalogue query parameters.", {
        issues: parsed.error.issues,
      });
    }

    const q = parsed.data;
    const [materials, categories] = await Promise.all([
      listMaterials(),
      listCategories(),
    ]);
    const materialMap = new Map(materials.map((m) => [m.slug, m]));
    const categoryMap = new Map(categories.map((c) => [c.slug, c]));

    if (q.ids && q.ids.length > 0) {
      const { found, missingIds } = await getProductsByIdsService(q.ids);
      return NextResponse.json(
        {
          items: found.map((p) =>
            mapProductToPublicCardDto(p, q.locale, materialMap, categoryMap),
          ),
          rawItems: found,
          missingIds,
          pagination: {
            page: 1,
            limit: found.length,
            total: found.length,
            hasMore: false,
          },
        },
        {
          headers: {
            "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
          },
        },
      );
    }

    const result = await queryCatalogueService({
      locale: q.locale,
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
    });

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
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch {
    return apiErrorJson(500, "INTERNAL_ERROR", "Unable to retrieve catalogue products.");
  }
}
