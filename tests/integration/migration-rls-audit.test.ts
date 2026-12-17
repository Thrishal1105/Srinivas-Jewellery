import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildProductJsonLd, buildStoreJsonLd } from "@/lib/seo-schema";
import { SAMPLE_PRODUCTS, SITE_SETTINGS } from "@/features/catalogue/sample-data";

describe("SQL Migrations, RLS Hardening & JSON-LD Contracts", () => {
  const migrationsDir = path.resolve(process.cwd(), "supabase/migrations");
  const sqlAll = fs
    .readdirSync(migrationsDir)
    .sort()
    .map((f) => fs.readFileSync(path.join(migrationsDir, f), "utf8"))
    .join("\n");

  it("enables RLS on all 22 core & supporting tables", () => {
    const tables = [
      "profiles",
      "media_library",
      "materials",
      "categories",
      "collections",
      "import_jobs",
      "products",
      "product_translations",
      "product_media",
      "product_collections",
      "attribute_definitions",
      "category_attributes",
      "product_attributes",
      "slug_redirects",
      "metal_rates",
      "homepage_sections",
      "pages",
      "page_translations",
      "navigation_items",
      "reviews",
      "site_settings",
      "audit_logs",
    ];
    for (const table of tables) {
      expect(sqlAll).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY;`);
    }
  });

  it("hardens is_verified_owner, single-owner constraint, max 5 images trigger, and internal column protection", () => {
    expect(sqlAll).toContain("CREATE UNIQUE INDEX idx_profiles_single_owner");
    expect(sqlAll).toContain("SECURITY DEFINER");
    expect(sqlAll).toContain("SET search_path = public, pg_temp");
    expect(sqlAll).toContain("REVOKE ALL ON FUNCTION public.is_verified_owner() FROM PUBLIC;");
    expect(sqlAll).toContain("fn_enforce_max_5_product_images");
    expect(sqlAll).toContain("FOR UPDATE;");
    expect(sqlAll).toContain("fk_product_media_resource_type");
    expect(sqlAll).toContain("fn_search_published_product_ids");
    expect(sqlAll).toContain(
      "REVOKE INSERT, UPDATE, DELETE, TRUNCATE, TRIGGER ON ALL TABLES IN SCHEMA public FROM anon;",
    );
    expect(sqlAll).toContain("REVOKE SELECT ON public.products, public.media_library, public.metal_rates FROM anon;");
    expect(sqlAll).toContain("REVOKE SELECT ON public.products, public.media_library, public.metal_rates FROM authenticated;");
    expect(sqlAll).toContain("WITH (security_invoker = true)");
  });

  it("builds JewelryStore and Product JSON-LD with Srinivas Jewellery & Works and zero price/offers", () => {
    const storeLd = buildStoreJsonLd(SITE_SETTINGS, "en");
    expect(storeLd.name).toBe("Srinivas Jewellery & Works");
    expect(JSON.stringify(storeLd).toLowerCase()).not.toContain('"price"');

    const prodLd = buildProductJsonLd(SAMPLE_PRODUCTS[0]!, "en", "Gold");
    expect(prodLd.brand.name).toBe("Srinivas Jewellery & Works");
    const serialized = JSON.stringify(prodLd).toLowerCase();
    expect(serialized).not.toContain('"offers"');
    expect(serialized).not.toContain('"price"');
  });
});
