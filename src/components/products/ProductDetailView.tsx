"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  Check,
  Heart,
  MessageCircle,
  Share2,
  X,
  ZoomIn,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getLocalizedValue } from "@/features/catalogue/query";
import { useWishlist } from "@/features/wishlist/use-wishlist";
import { trackGaEvent } from "@/lib/analytics/ga4-events";
import { buildCloudinaryUrl, buildCloudinaryVideoPoster } from "@/lib/cloudinary/urls";
import { buildProductWhatsAppUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { ProductCard } from "./ProductCard";
import type { CategoryItem, MaterialItem, ProductItem } from "@/types/catalogue";
import type { AppLocale } from "@/types/locale";

export function ProductDetailView({
  product,
  relatedProducts,
  locale,
  material,
  category,
  whatsappNumber,
  isPreview = false,
}: {
  product: ProductItem;
  relatedProducts: ProductItem[];
  locale: AppLocale;
  material?: MaterialItem;
  category?: CategoryItem;
  whatsappNumber: string;
  isPreview?: boolean;
}) {
  const tCat = useTranslations("catalogue");
  const tPdp = useTranslations("pdp");
  const tAvail = useTranslations("availability");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const { isSaved, toggleItem, hydrated } = useWishlist();

  const images = product.media.filter((m) => m.role === "image");
  const videoItem = product.media.find((m) => m.role === "video");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeImage = images[selectedIndex] ?? images[0];
  const saved = hydrated && isSaved(product.id);

  const titleResult = getLocalizedValue(product.title, locale);
  const descResult = getLocalizedValue(product.description, locale);
  const showFallbackNotice =
    locale === "te" &&
    (!product.isTranslationApproved || titleResult.isFallback || descResult.isFallback);

  const siteOrigin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const canonicalUrl = `${siteOrigin}/${locale}/product/${product.slug}`;

  const whatsappHref = buildProductWhatsAppUrl({
    whatsappNumber,
    productTitle: titleResult.value,
    sku: product.sku,
    productUrl: canonicalUrl,
  });

  // Hide empty optional specifications per REQ-CAT-005
  const visibleSpecs = product.specifications.filter(
    (spec) => spec.value !== null && spec.value.trim().length > 0,
  );

  useEffect(() => {
    if (isPreview) return;
    trackGaEvent("view_item", {
      item_id: product.id,
      item_name: titleResult.value,
      item_category: product.categorySlug,
      material: product.materialSlug,
      purity: product.purityCode ?? undefined,
      locale,
    });
  }, [isPreview, product.id, product.categorySlug, product.materialSlug, product.purityCode, titleResult.value, locale]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!zoomOpen) return;
      if (e.key === "Escape") setZoomOpen(false);
      if (e.key === "ArrowRight") {
        setSelectedIndex((prev) => (prev + 1) % images.length);
      }
      if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomOpen, images.length]);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: titleResult.value,
          url: canonicalUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore user cancellation
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#4A433D]">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-[#722F37]">
              {tNav("home")}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          {material && (
            <>
              <li>
                <Link
                  href={`/jewellery/${material.slug}`}
                  className="hover:text-[#722F37]"
                >
                  {getLocalizedValue(material.name, locale).value}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
            </>
          )}
          {category && (
            <>
              <li>
                <Link
                  href={`/category/${category.slug}`}
                  className="hover:text-[#722F37]"
                >
                  {getLocalizedValue(category.name, locale).value}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
            </>
          )}
          <li className="font-medium text-[#141210]" aria-current="page">
            {titleResult.value}
          </li>
        </ol>
      </nav>

      {isPreview && (
        <div
          data-testid="admin-preview-banner"
          className="mb-6 flex items-center gap-3 rounded-xl border border-[#722F37]/40 bg-[#722F37]/10 px-4 py-3 text-sm text-[#722F37]"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {locale === "te"
              ? "అడ్మిన్ ప్రివ్యూ మోడ్ (పబ్లిక్‌గా ప్రచురించబడలేదు • noindex)."
              : "Owner Preview Mode — This draft/archived item is uncached and marked noindex."}
          </span>
        </div>
      )}

      {showFallbackNotice && (
        <div
          role="status"
          data-testid="telugu-fallback-banner"
          className="mb-6 flex items-center gap-2.5 rounded-lg border border-[#C5A059]/60 bg-white px-4 py-3 text-xs font-medium text-[#722F37]"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#C5A059]" aria-hidden="true" />
          <span>{tPdp("translationFallbackBanner")}</span>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Gallery, Optional Video & Zoom */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[#E8E1D5] bg-white">
            {showVideo && videoItem ? (
              <video
                src={buildCloudinaryUrl(videoItem.url, "video")}
                poster={
                  videoItem.posterUrl ??
                  buildCloudinaryVideoPoster(videoItem.url) ??
                  (activeImage ? buildCloudinaryUrl(activeImage.url, "display") : undefined)
                }
                controls
                playsInline
                preload="none"
                aria-label={tPdp("videoTitle")}
                data-testid="pdp-product-video"
                className="h-full w-full bg-[#141210] object-contain"
              >
                {tPdp("videoUnsupported")}
              </video>
            ) : (
              activeImage && (
                <Image
                  src={buildCloudinaryUrl(activeImage.url, "display")}
                  alt={getLocalizedValue(activeImage.alt, locale).value}
                  fill
                  priority
                  sizes="(max-width: 1024px) 92vw, 46vw"
                  className="object-cover"
                />
              )
            )}
            {!showVideo && (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label={tPdp("zoomOpen")}
                data-testid="pdp-zoom-button"
                className="absolute right-3 bottom-3 inline-flex h-11 items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white/95 px-3.5 text-xs font-medium text-[#141210] shadow-sm hover:border-[#C5A059]"
              >
                <ZoomIn className="h-4 w-4 text-[#722F37]" aria-hidden="true" />
                <span>{tPdp("zoomOpen")}</span>
              </button>
            )}
          </div>

          {(images.length > 1 || Boolean(videoItem)) && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    setShowVideo(false);
                    setSelectedIndex(idx);
                  }}
                  aria-label={`View image ${idx + 1}`}
                  className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                    !showVideo && selectedIndex === idx
                      ? "border-[#C5A059]"
                      : "border-[#E8E1D5] opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={getLocalizedValue(img.alt, locale).value}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))}
              {videoItem && (
                <button
                  type="button"
                  onClick={() => setShowVideo(true)}
                  aria-label={tPdp("videoTitle")}
                  className={`flex h-20 w-16 shrink-0 items-center justify-center rounded-lg border-2 bg-[#141210] px-1 text-center text-[11px] font-semibold text-[#C5A059] ${
                    showVideo ? "border-[#C5A059]" : "border-[#E8E1D5] opacity-85 hover:opacity-100"
                  }`}
                >
                  {tPdp("videoTitle")}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right: Product Info, CTA, Dynamic Specs */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#141210] px-3 py-1 font-mono text-xs font-semibold text-[#C5A059]">
              {tPdp("sku")}: {product.sku}
            </span>
            <span className="rounded-full border border-[#722F37]/30 bg-[#722F37]/10 px-3 py-1 text-xs font-semibold text-[#722F37]">
              {tAvail(product.availabilityStatus)}
            </span>
            {product.isSampleData && (
              <span
                data-testid="pdp-sample-badge"
                className="rounded-full border border-[#C5A059]/60 bg-white px-3 py-1 text-xs font-semibold text-[#7A591E]"
              >
                {tCommon("sampleTag")}
              </span>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl leading-tight font-semibold text-[#141210] sm:text-4xl">
            {titleResult.value}
          </h1>

          <div className="mt-3 flex flex-wrap gap-4 text-sm text-[#4A433D]">
            {material && (
              <span>
                <strong>{tPdp("material")}:</strong>{" "}
                <Link
                  href={`/jewellery/${material.slug}`}
                  className="text-[#722F37] underline underline-offset-4"
                >
                  {getLocalizedValue(material.name, locale).value}
                </Link>
              </span>
            )}
            {category && (
              <span>
                <strong>{tPdp("category")}:</strong>{" "}
                <Link
                  href={`/category/${category.slug}`}
                  className="text-[#722F37] underline underline-offset-4"
                >
                  {getLocalizedValue(category.name, locale).value}
                </Link>
              </span>
            )}
          </div>

          <p className="mt-5 text-base leading-relaxed text-[#4A433D]">
            {descResult.value}
          </p>

          {product.availabilityStatus === "out_of_stock" && (
            <div className="mt-4 rounded-lg border border-[#722F37]/30 bg-[#722F37]/5 px-4 py-3 text-sm text-[#722F37]">
              {tPdp("outOfStockNote")}
            </div>
          )}

          {/* Hidden Price Policy Notice */}
          <div
            data-testid="price-on-enquiry-box"
            className="mt-5 rounded-xl border border-[#C5A059]/45 bg-white p-4"
          >
            <p className="text-sm font-semibold text-[#141210]">
              {tCat("priceOnEnquiry")}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#4A433D]">
              {tPdp("pricePolicy")}
            </p>
          </div>

          {/* Primary Actions */}
          <div className="mt-6 space-y-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="pdp-whatsapp-enquiry"
              onClick={() =>
                trackGaEvent("whatsapp_click", {
                  source: "pdp",
                  item_id: product.id,
                  sku: product.sku,
                  item_name: titleResult.value,
                  locale,
                })
              }
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#1B5E20] px-6 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-colors hover:bg-[#144718] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {tCat("enquireWhatsApp")}
            </a>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Button
                type="button"
                size="lg"
                variant={saved ? "maroon" : "outlineDark"}
                onClick={() => {
                  toggleItem(product.id, product.slug);
                  trackGaEvent("add_to_wishlist", {
                    item_id: product.id,
                    item_name: titleResult.value,
                    sku: product.sku,
                    action: saved ? "remove" : "add",
                    locale,
                  });
                }}
                aria-pressed={saved}
                data-testid="pdp-wishlist-button"
                className="w-full"
              >
                <Heart
                  className={`h-4 w-4 ${saved ? "fill-current" : ""}`}
                  aria-hidden="true"
                />
                {saved ? tCat("savedWishlist") : tCat("saveWishlist")}
              </Button>

              <Button
                type="button"
                size="lg"
                variant="outlineDark"
                onClick={handleShare}
                className="w-full"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    {tPdp("linkCopied")}
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    {tPdp("share")}
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Dynamic Specifications Table */}
          {visibleSpecs.length > 0 && (
            <section className="mt-8">
              <h2 className="font-display text-xl font-semibold text-[#141210]">
                {tPdp("specsTitle")}
              </h2>
              <dl className="mt-3 divide-y divide-[#E8E1D5] rounded-xl border border-[#E8E1D5] bg-white">
                {visibleSpecs.map((spec) => (
                  <div
                    key={spec.key}
                    className="grid grid-cols-2 gap-4 px-4 py-3 text-sm"
                  >
                    <dt className="font-medium text-[#4A433D]">
                      {getLocalizedValue(spec.label, locale).value}
                    </dt>
                    <dd className="text-right font-semibold text-[#141210]">
                      {spec.value}
                      {spec.unit ? ` ${spec.unit}` : ""}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-[#E8E1D5] pt-12">
          <h2 className="font-display text-2xl font-semibold text-[#141210]">
            {tPdp("relatedTitle")}
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Zoom Modal */}
      {zoomOpen && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={titleResult.value}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-[#FAF7F0] p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label={tPdp("zoomClose")}
              className="absolute top-4 right-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#141210] text-[#FAF7F0]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="relative aspect-[4/5] max-h-[82vh] w-full">
              <Image
                src={activeImage.url}
                alt={getLocalizedValue(activeImage.alt, locale).value}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
