"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Heart, Trash2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useWishlist } from "@/features/wishlist/use-wishlist";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/products/ProductCard";
import type { ProductItem } from "@/types/catalogue";
import type { AppLocale } from "@/types/locale";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

export function WishlistView({ locale }: { locale: AppLocale }) {
  const tWish = useTranslations("wishlist");
  const { items, hydrated, removeItem, clearAll } = useWishlist();
  const [found, setFound] = useState<ProductItem[]>([]);
  const [missingIds, setMissingIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hydrated || items.length === 0) return;

    let cancelled = false;

    const loadWishlistProducts = async () => {
      setLoading(true);
      try {
        const uuidEntries = items.filter((e) => UUID_REGEX.test(e.productId));
        const nonUuidEntries = items.filter((e) => !UUID_REGEX.test(e.productId));

        const resolvedFound: ProductItem[] = [];
        const resolvedMissing: string[] = [];

        // Batch valid UUIDs in chunks of up to 50 per API contract
        for (const chunk of chunkArray(uuidEntries, 50)) {
          const idsParam = chunk.map((e) => e.productId).join(",");
          const res = await fetch(
            `/api/products?ids=${encodeURIComponent(idsParam)}&locale=${locale}`,
          );
          if (res.ok) {
            const data = (await res.json()) as {
              rawItems?: ProductItem[];
              missingIds?: string[];
            };
            resolvedFound.push(...(data.rawItems ?? []));
            resolvedMissing.push(...(data.missingIds ?? []));
          } else {
            resolvedMissing.push(...chunk.map((e) => e.productId));
          }
        }

        // Support legacy offline dev-fixture IDs (e.g. prod-001) by slug API while treating unknown IDs as missing
        for (const entry of nonUuidEntries) {
          if (entry.productId.startsWith("prod-") && entry.slug) {
            const res = await fetch(
              `/api/products/${encodeURIComponent(entry.slug)}?locale=${locale}`,
            );
            if (res.ok) {
              const data = (await res.json()) as { product?: ProductItem };
              if (data.product) {
                resolvedFound.push(data.product);
                continue;
              }
            }
          }
          resolvedMissing.push(entry.productId);
        }

        if (!cancelled) {
          setFound(resolvedFound);
          setMissingIds(resolvedMissing);
        }
      } catch {
        if (!cancelled) {
          setFound([]);
          setMissingIds(items.map((e) => e.productId));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadWishlistProducts();
    return () => {
      cancelled = true;
    };
  }, [hydrated, items, locale]);

  if (!hydrated || loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-40 animate-pulse rounded-xl bg-white" />
      </div>
    );
  }

  const displayedFound = items.length === 0 ? [] : found;
  const displayedMissing = items.length === 0 ? [] : missingIds;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8E1D5] pb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#141210]">
            {tWish("title")}
          </h1>
          <p className="mt-2 text-sm text-[#4A433D]">{tWish("subtitle")}</p>
        </div>
        {items.length > 0 && (
          <Button
            type="button"
            variant="outlineDark"
            onClick={clearAll}
            data-testid="clear-wishlist-button"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {tWish("clearAll")}
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E8E1D5] bg-white px-6 py-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#C5A059]" aria-hidden="true" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-[#141210]">
            {tWish("emptyTitle")}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#4A433D]">
            {tWish("emptyDesc")}
          </p>
          <Button asChild className="mt-6">
            <Link href="/jewellery">{tWish("browseCta")}</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {displayedFound.length > 0 && (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {displayedFound.map((product) => (
                <ProductCard key={product.id} product={product} locale={locale} />
              ))}
            </div>
          )}

          {displayedMissing.length > 0 && (
            <div className="space-y-3">
              {displayedMissing.map((missingId) => (
                <div
                  key={missingId}
                  data-testid="wishlist-unavailable-item"
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E8E1D5] bg-white p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#722F37]">
                      {tWish("unavailableTitle")}
                    </p>
                    <p className="text-xs text-[#4A433D]">
                      {tWish("unavailableDesc")} ({missingId})
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outlineDark"
                    onClick={() => removeItem(missingId)}
                  >
                    {tWish("remove")}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
