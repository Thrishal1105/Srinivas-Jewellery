"use client";

import { useTranslations } from "next-intl";
import { Heart, Trash2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getProductsByIds } from "@/features/catalogue/query";
import { useWishlist } from "@/features/wishlist/use-wishlist";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/products/ProductCard";
import type { AppLocale } from "@/types/locale";

export function WishlistView({ locale }: { locale: AppLocale }) {
  const tWish = useTranslations("wishlist");
  const { items, hydrated, removeItem, clearAll } = useWishlist();

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-40 animate-pulse rounded-xl bg-white" />
      </div>
    );
  }

  const ids = items.map((entry) => entry.productId);
  const { found, missingIds } = getProductsByIds(ids);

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
          {found.length > 0 && (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {found.map((product) => (
                <ProductCard key={product.id} product={product} locale={locale} />
              ))}
            </div>
          )}

          {missingIds.length > 0 && (
            <div className="space-y-3">
              {missingIds.map((missingId) => (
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
