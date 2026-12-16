import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getLocalizedValue } from "@/features/catalogue/query";
import { listCollections } from "@/server/services/catalogue-service";
import type { AppLocale } from "@/types/locale";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "catalogue" });
  return {
    title: t("collectionsTitle"),
    description: t("collectionsSubtitle"),
    alternates: {
      canonical: `/${locale}/collections`,
      languages: { en: "/en/collections", te: "/te/collections", "x-default": "/en/collections" },
    },
  };
}

export default async function CollectionsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "catalogue" });
  const collections = await listCollections();

  return (
    <main>
      <div className="bg-[#141210] px-4 py-12 text-[#FAF7F0] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-3xl font-semibold text-[#C5A059] sm:text-4xl">
            {t("collectionsTitle")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#FAF7F0]/80 sm:text-base">
            {t("collectionsSubtitle")}
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        {collections.map((col) => (
          <Link
            key={col.id}
            href={`/collections/${col.slug}`}
            className="group overflow-hidden rounded-2xl border border-[#E8E1D5] bg-white shadow-xs transition-all hover:border-[#C5A059] hover:shadow-md"
          >
            <div className="relative aspect-[4/3] bg-[#FAF7F0]">
              <Image
                src={col.bannerImage}
                alt={getLocalizedValue(col.name, typedLocale).value}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="p-5">
              <h2 className="font-display text-xl font-semibold text-[#141210] group-hover:text-[#722F37]">
                {getLocalizedValue(col.name, typedLocale).value}
              </h2>
              <p className="mt-2 text-sm text-[#4A433D]">
                {getLocalizedValue(col.description, typedLocale).value}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
