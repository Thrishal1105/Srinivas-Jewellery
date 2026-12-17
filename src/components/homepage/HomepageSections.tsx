import Image from "next/image";
import { getTranslations } from "next-intl/server";
import {
  ArrowRight,
  Award,
  Hammer,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getLocalizedValue } from "@/features/catalogue/query";
import {
  listCategories,
  listCollections,
  listMaterials,
  queryCatalogueService,
} from "@/server/services/catalogue-service";
import {
  getApprovedReviewsService,
  getHomepageSectionsService,
  getSiteSettingsService,
} from "@/server/services/content-service";
import { buildStoreJsonLd } from "@/lib/seo-schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildCustomRepairWhatsAppUrl,
  buildGeneralWhatsAppUrl,
} from "@/lib/whatsapp";
import { RevealBlock } from "@/components/animations/MotionProvider";
import { ProductCard } from "@/components/products/ProductCard";
import { Button } from "@/components/ui/button";
import { PromoShowcase } from "./PromoShowcase";
import type { AppLocale } from "@/types/locale";

export async function HomepageSections({ locale }: { locale: AppLocale }) {
  const tHome = await getTranslations({ locale, namespace: "home" });
  const tBrand = await getTranslations({ locale, namespace: "brand" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  const [
    materials,
    categories,
    collections,
    newArrivalsRes,
    bestsellersRes,
    reviews,
    siteSettings,
    cmsSections,
  ] = await Promise.all([
    listMaterials(),
    listCategories(),
    listCollections(),
    queryCatalogueService({ locale, sort: "newest", page: 1, limit: 4 }),
    queryCatalogueService({ locale, sort: "featured", page: 1, limit: 4 }),
    getApprovedReviewsService(),
    getSiteSettingsService(),
    getHomepageSectionsService(),
  ]);

  const newArrivals = newArrivalsRes.items;
  const bestsellers = bestsellersRes.items.filter((p) => p.isBestseller).length > 0
    ? bestsellersRes.items.filter((p) => p.isBestseller).slice(0, 4)
    : bestsellersRes.items.slice(0, 4);
  const featuredCollections = collections.filter((c) => c.isFeatured).slice(0, 4);

  const isSectionEnabled = (key: string) => {
    if (cmsSections.length === 0) return true;
    return cmsSections.some((s) => s.section_key === key && s.is_enabled);
  };

  const promoSection = cmsSections.find((s) => s.section_key === "promo_video");
  const promoContent = (promoSection?.content_json ?? {}) as Record<string, unknown>;
  const promoVideoUrl =
    typeof promoContent.videoUrl === "string" && promoContent.videoUrl.trim()
      ? promoContent.videoUrl.trim()
      : null;
  const promoPosterUrl =
    typeof promoContent.posterUrl === "string" && promoContent.posterUrl.trim()
      ? promoContent.posterUrl.trim()
      : null;
  const promoIsAi = Boolean(promoContent.isAiPromotional);

  const generalWa = buildGeneralWhatsAppUrl(siteSettings.whatsappNumber);
  const customWa = buildCustomRepairWhatsAppUrl(siteSettings.whatsappNumber);

  return (
    <main>
      <JsonLd data={buildStoreJsonLd(siteSettings, locale)} />
      {/* Section 3: Dark Cinematic Hero */}
      <section className="relative overflow-hidden bg-[#141210] text-[#FAF7F0]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C5A059]/45 bg-[#C5A059]/10 px-4 py-1.5 text-xs font-medium tracking-wide text-[#C5A059]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {tHome("heroBadge")}
            </span>

            <h1 className="mt-5 font-display text-3xl leading-tight font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
              {tHome("heroTitle")}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#FAF7F0]/80 sm:text-lg">
              {tHome("heroSubtitle")}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/jewellery">
                  {tHome("heroPrimaryCta")}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href={generalWa} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                  {tHome("heroSecondaryCta")}
                </a>
              </Button>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5">
            <div className="relative flex flex-col items-center rounded-3xl border border-[#C5A059]/45 bg-gradient-to-b from-[#2A1115] to-[#141210] p-6 text-center shadow-2xl sm:p-8">
              <Image
                src={siteSettings.logoUrl}
                alt={tBrand("name")}
                width={260}
                height={260}
                priority
                fetchPriority="high"
                sizes="(max-width: 768px) 200px, 260px"
                className="h-44 w-44 rounded-full border-2 border-[#C5A059] object-cover shadow-xl sm:h-60 sm:w-60"
              />
              <p className="mt-5 font-display text-lg font-semibold text-[#C5A059]">
                {tBrand("name")}
              </p>
              <p className="mt-1 text-xs text-[#FAF7F0]/80">
                {tBrand("proprietor")} • {tBrand("locationShort")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Shop by Jewellery Type */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <RevealBlock>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#141210] sm:text-3xl">
                {tHome("typesTitle")}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#4A433D]">
                {tHome("typesSubtitle")}
              </p>
            </div>
            <Link
              href="/jewellery"
              className="text-sm font-semibold text-[#722F37] underline underline-offset-4 hover:text-[#141210]"
            >
              {tHome("viewAll")}
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {materials.map((mat) => (
              <Link
                key={mat.id}
                href={`/jewellery/${mat.slug}`}
                className="group overflow-hidden rounded-xl border border-[#E8E1D5] bg-white p-3 transition-all hover:-translate-y-0.5 hover:border-[#C5A059] hover:shadow-md"
              >
                <div className="relative aspect-[4/4] overflow-hidden rounded-lg bg-[#FAF7F0]">
                  <Image
                    src={mat.coverImage}
                    alt={getLocalizedValue(mat.name, locale).value}
                    fill
                    sizes="(max-width: 768px) 45vw, 220px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-3 text-center font-display text-base font-semibold text-[#141210] group-hover:text-[#722F37]">
                  {getLocalizedValue(mat.name, locale).value}
                </h3>
              </Link>
            ))}
          </div>
        </RevealBlock>
      </section>

      {/* Section 5: Shop by Category */}
      <section className="border-y border-[#E8E1D5] bg-white/70 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <RevealBlock>
            <h2 className="font-display text-2xl font-semibold text-[#141210] sm:text-3xl">
              {tHome("categoriesTitle")}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#4A433D]">
              {tHome("categoriesSubtitle")}
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {categories.slice(0, 12).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="group flex flex-col items-center rounded-xl border border-[#E8E1D5] bg-white p-3 text-center transition-colors hover:border-[#C5A059]"
                >
                  <div className="relative h-24 w-24 overflow-hidden rounded-full border border-[#E8E1D5] bg-[#FAF7F0]">
                    <Image
                      src={cat.image}
                      alt={getLocalizedValue(cat.name, locale).value}
                      fill
                      sizes="96px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-3 text-sm font-medium text-[#141210] group-hover:text-[#722F37]">
                    {getLocalizedValue(cat.name, locale).value}
                  </span>
                </Link>
              ))}
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Section 6: New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <RevealBlock>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#141210] sm:text-3xl">
                {tHome("newArrivalsTitle")}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#4A433D]">
                {tHome("newArrivalsSubtitle")}
              </p>
            </div>
            <Link
              href="/collections/new-arrivals"
              className="text-sm font-semibold text-[#722F37] underline underline-offset-4"
            >
              {tHome("viewAll")}
            </Link>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        </RevealBlock>
      </section>

      {/* Section 7: Featured Collections */}
      <section className="border-y border-[#E8E1D5] bg-white/70 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <RevealBlock>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#141210] sm:text-3xl">
                  {tHome("collectionsTitle")}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#4A433D]">
                  {tHome("collectionsSubtitle")}
                </p>
              </div>
              <Link
                href="/collections"
                className="text-sm font-semibold text-[#722F37] underline underline-offset-4"
              >
                {tHome("viewAll")}
              </Link>
            </div>
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredCollections.map((col) => (
                <Link
                  key={col.id}
                  href={`/collections/${col.slug}`}
                  className="group overflow-hidden rounded-xl border border-[#E8E1D5] bg-white shadow-xs transition-all hover:border-[#C5A059] hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] bg-[#FAF7F0]">
                    <Image
                      src={col.bannerImage}
                      alt={getLocalizedValue(col.name, locale).value}
                      fill
                      sizes="(max-width: 768px) 92vw, 300px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-lg font-semibold text-[#141210] group-hover:text-[#722F37]">
                      {getLocalizedValue(col.name, locale).value}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-[#4A433D]">
                      {getLocalizedValue(col.description, locale).value}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Section 8: Promotional Jewellery Video Showcase (Client Island) */}
      {isSectionEnabled("promo_video") && (
        <PromoShowcase
          locale={locale}
          title={
            locale === "te" && promoSection?.title_te
              ? promoSection.title_te
              : promoSection?.title_en || tHome("promoTitle")
          }
          subtitle={
            locale === "te" && promoSection?.subtitle_te
              ? promoSection.subtitle_te
              : promoSection?.subtitle_en || tHome("promoSubtitle")
          }
          note={tHome("promoNote")}
          playLabel={tHome("promoPlay")}
          pauseLabel={tHome("promoPause")}
          videoUrl={promoVideoUrl}
          posterUrl={promoPosterUrl}
          isAiPromotional={promoIsAi}
        />
      )}

      {/* Section 9: Bestselling Products */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <RevealBlock>
          <h2 className="font-display text-2xl font-semibold text-[#141210] sm:text-3xl">
            {tHome("bestsellersTitle")}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#4A433D]">
            {tHome("bestsellersSubtitle")}
          </p>
          <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        </RevealBlock>
      </section>

      {/* Section 10: Custom Jewellery & Repair Services */}
      <section className="border-y border-[#E8E1D5] bg-[#722F37] px-4 py-14 text-[#FAF7F0] sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">
              {tHome("servicesTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#FAF7F0]/90 sm:text-base">
              {tHome("servicesSubtitle")}
            </p>
          </div>
          <Button asChild size="lg">
            <a href={customWa} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {tHome("servicesCta")}
            </a>
          </Button>
        </div>
      </section>

      {/* Section 11: About the Business */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-2xl border border-[#E8E1D5] bg-white p-6 sm:p-10 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-4">
            <Image
              src={siteSettings.logoUrl}
              alt={tBrand("name")}
              width={220}
              height={220}
              sizes="(max-width: 768px) 192px, 224px"
              className="h-48 w-48 rounded-full border-2 border-[#C5A059] object-cover shadow-md sm:h-56 sm:w-56"
            />
          </div>
          <div className="lg:col-span-8">
            <h2 className="font-display text-2xl font-semibold text-[#141210] sm:text-3xl">
              {tHome("aboutTitle")}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4A433D]">
              {tHome("aboutBody")}
            </p>
            <Button asChild variant="maroon" className="mt-6">
              <Link href="/about">{tHome("aboutCta")}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Section 12: Quality & Craftsmanship */}
      <section className="border-y border-[#E8E1D5] bg-white/70 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="font-display text-2xl font-semibold text-[#141210] sm:text-3xl">
            {tHome("craftTitle")}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#4A433D]">
            {tHome("craftSubtitle")}
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: ShieldCheck, title: tHome("craftPillars.oneTitle"), desc: tHome("craftPillars.oneDesc") },
              { icon: Hammer, title: tHome("craftPillars.twoTitle"), desc: tHome("craftPillars.twoDesc") },
              { icon: Wrench, title: tHome("craftPillars.threeTitle"), desc: tHome("craftPillars.threeDesc") },
              { icon: Award, title: tHome("craftPillars.fourTitle"), desc: tHome("craftPillars.fourDesc") },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#E8E1D5] bg-white p-5"
                >
                  <Icon className="h-6 w-6 text-[#7A591E]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-lg font-semibold text-[#141210]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4A433D]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 13: Genuine Customer Reviews (Sample Placeholders when unverified) */}
      {isSectionEnabled("reviews") && (
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#141210] sm:text-3xl">
              {tHome("reviewsTitle")}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#4A433D]">
              {tHome("reviewsSubtitle")}
            </p>
          </div>
          <Button asChild variant="outlineDark">
            <a
              href={siteSettings.googleBusinessProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {tHome("reviewsGoogleCta")}
            </a>
          </Button>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between rounded-xl border border-[#E8E1D5] bg-white p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-[#C5A059]">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <span className="rounded bg-[#FAF7F0] px-2 py-0.5 text-[10px] font-medium text-[#722F37]">
                    {review.isSamplePlaceholder ? tCommon("sampleTag") : review.source}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#4A433D]">
                  &ldquo;{getLocalizedValue(review.text, locale).value}&rdquo;
                </p>
              </div>
              <p className="mt-4 border-t border-[#E8E1D5] pt-3 text-xs font-semibold text-[#141210]">
                {review.customerName}
              </p>
            </article>
          ))}
        </div>
      </section>
      )}

      {/* Section 14: Store Location & Google Maps */}
      <section className="border-t border-[#E8E1D5] bg-white px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-semibold text-[#141210] sm:text-3xl">
              {tHome("locationTitle")}
            </h2>
            <p className="mt-2 text-sm text-[#4A433D]">
              {tHome("locationSubtitle")}
            </p>
            <div className="mt-5 space-y-2 text-sm text-[#141210]">
              <p className="flex items-start gap-2 font-medium">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#722F37]" aria-hidden="true" />
                <span>{tBrand("address")}</span>
              </p>
              <p className="pl-6 text-[#4A433D]">{tBrand("hours")}</p>
              <p className="pl-6 text-[#4A433D]">
                Phone: {siteSettings.phoneDisplay} | WhatsApp: +91 96038 42224
              </p>
            </div>
            <Button asChild variant="maroon" className="mt-6">
              <a
                href={siteSettings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {tHome("directionsCta")}
              </a>
            </Button>
          </div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#E8E1D5] bg-[#FAF7F0] p-6 text-center">
              <MapPin className="mx-auto h-10 w-10 text-[#722F37]" aria-hidden="true" />
              <p className="mt-3 font-display text-lg font-semibold text-[#141210]">
                {tBrand("name")}
              </p>
              <p className="mt-1 text-sm text-[#4A433D]">{tBrand("address")}</p>
              <p className="mt-3 text-xs text-[#7A591E]">
                Interactive Google Maps iframe activates once verified exact coordinates URL is supplied.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
