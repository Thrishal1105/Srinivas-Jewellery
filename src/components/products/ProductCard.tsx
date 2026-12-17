"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Heart, MessageCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import {
  getCategoryBySlug,
  getLocalizedValue,
  getMaterialBySlug,
} from "@/features/catalogue/query";
import { SITE_SETTINGS } from "@/features/catalogue/sample-data";
import { useWishlist } from "@/features/wishlist/use-wishlist";
import { trackGaEvent } from "@/lib/analytics/ga4-events";
import { buildCloudinaryUrl } from "@/lib/cloudinary/urls";
import { buildProductWhatsAppUrl } from "@/lib/whatsapp";
import type { ProductItem } from "@/types/catalogue";
import type { AppLocale } from "@/types/locale";

export function ProductCard({
  product,
  locale,
  priorityImage = false,
}: {
  product: ProductItem;
  locale: AppLocale;
  priorityImage?: boolean;
}) {
  const tCat = useTranslations("catalogue");
  const tAvail = useTranslations("availability");
  const tCommon = useTranslations("common");
  const { isSaved, toggleItem, hydrated } = useWishlist();

  const saved = hydrated && isSaved(product.id);
  const { value: title } = getLocalizedValue(product.title, locale);
  const material = getMaterialBySlug(product.materialSlug);
  const category = getCategoryBySlug(product.categorySlug);
  const primaryImage =
    product.media.find((m) => m.isPrimary && m.role === "image") ??
    product.media[0];

  const siteOrigin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const productUrl = `${siteOrigin}/${locale}/product/${product.slug}`;
  const whatsappHref = buildProductWhatsAppUrl({
    whatsappNumber: SITE_SETTINGS.whatsappNumber,
    productTitle: title,
    sku: product.sku,
    productUrl,
  });

  const availStyle =
    product.availabilityStatus === "in_stock"
      ? "bg-emerald-950/90 text-emerald-100"
      : product.availabilityStatus === "made_to_order"
        ? "bg-[#722F37] text-[#FAF7F0]"
        : "bg-stone-800 text-stone-100";

  return (
    <article
      data-testid="product-card"
      className="group flex flex-col overflow-hidden rounded-xl border border-[#E8E1D5] bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5A059] hover:shadow-md"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#FAF7F0]">
        <Link
          href={`/product/${product.slug}`}
          className="block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
        >
          {primaryImage && (
            <Image
              src={buildCloudinaryUrl(primaryImage.url, "display")}
              alt={getLocalizedValue(primaryImage.alt, locale).value}
              fill
              priority={priorityImage}
              sizes="(max-width: 768px) 46vw, (max-width: 1200px) 30vw, 260px"
              className="object-cover transition-transform duration-300 group-hover:scale-103"
            />
          )}
        </Link>

        <span
          className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide ${availStyle}`}
        >
          {tAvail(product.availabilityStatus)}
        </span>

        <button
          type="button"
          onClick={() => {
            toggleItem(product.id, product.slug);
            trackGaEvent("add_to_wishlist", {
              item_id: product.id,
              item_name: title,
              sku: product.sku,
              action: saved ? "remove" : "add",
              locale,
            });
          }}
          aria-pressed={saved}
          aria-label={saved ? tCat("savedWishlist") : tCat("saveWishlist")}
          data-testid={`wishlist-toggle-${product.sku}`}
          className={`absolute top-2 right-2 inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-[#C5A059] ${
            saved
              ? "border-[#722F37] bg-[#722F37] text-white"
              : "border-[#E8E1D5] bg-white/90 text-[#141210] hover:border-[#C5A059] hover:text-[#722F37]"
          }`}
        >
          <Heart
            className={`h-4 w-4 ${saved ? "fill-current" : ""}`}
            aria-hidden="true"
          />
        </button>

        {product.isSampleData && (
          <span className="absolute bottom-2 left-2 rounded bg-[#141210]/75 px-2 py-0.5 text-[10px] font-medium text-[#C5A059]">
            {tCommon("sampleTag")}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
        <div>
          <p className="text-[11px] font-medium tracking-wider text-[#7A591E] uppercase">
            {material ? getLocalizedValue(material.name, locale).value : product.materialSlug}{" "}
            •{" "}
            {category ? getLocalizedValue(category.name, locale).value : product.categorySlug}
          </p>

          <h3 className="mt-1 line-clamp-2 font-display text-base leading-snug font-semibold text-[#141210]">
            <Link
              href={`/product/${product.slug}`}
              className="hover:text-[#722F37] focus-visible:outline-2 focus-visible:outline-[#C5A059]"
            >
              {title}
            </Link>
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-[#4A433D]">
            <span className="rounded bg-[#FAF7F0] px-2 py-0.5 font-mono">
              {product.sku}
            </span>
            {product.purityCode && (
              <span className="rounded bg-[#FAF7F0] px-2 py-0.5 font-medium">
                {product.purityCode}
              </span>
            )}
            {product.weightGrams !== null && (
              <span className="rounded bg-[#FAF7F0] px-2 py-0.5 font-medium">
                {product.weightGrams}g
              </span>
            )}
          </div>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#E8E1D5]/80 pt-3">
          <span className="text-xs font-medium text-[#722F37]">
            {tCat("priceOnEnquiry")}
          </span>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp — ${tCat("enquireWhatsApp")} — ${title}`}
            onClick={() =>
              trackGaEvent("whatsapp_click", {
                source: "product_card",
                item_id: product.id,
                sku: product.sku,
                item_name: title,
                locale,
              })
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#141210] px-2.5 text-xs font-medium text-[#FAF7F0] transition-colors hover:bg-[#722F37]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
