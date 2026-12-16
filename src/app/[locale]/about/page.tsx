import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MessageCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getLocalizedValue } from "@/features/catalogue/query";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { getSiteSettingsService } from "@/server/services/content-service";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/types/locale";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return {
    title: t("aboutTitle"),
    description: t("aboutIntro"),
    alternates: {
      canonical: `/${locale}/about`,
      languages: { en: "/en/about", te: "/te/about", "x-default": "/en/about" },
    },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;
  const tPages = await getTranslations({ locale, namespace: "pages" });
  const tBrand = await getTranslations({ locale, namespace: "brand" });
  const tHome = await getTranslations({ locale, namespace: "home" });
  const siteSettings = await getSiteSettingsService();

  const waUrl = buildGeneralWhatsAppUrl(siteSettings.whatsappNumber);

  return (
    <main>
      <div className="bg-[#141210] px-4 py-12 text-[#FAF7F0] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <h1 className="font-display text-3xl font-semibold text-[#C5A059] sm:text-4xl">
            {tPages("aboutTitle")}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#FAF7F0]/80 sm:text-base">
            {tPages("aboutIntro")}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-2xl border border-[#E8E1D5] bg-white p-6 sm:p-8 md:grid-cols-12">
          <div className="flex justify-center md:col-span-4">
            <Image
              src={siteSettings.logoUrl}
              alt={tBrand("name")}
              width={220}
              height={220}
              className="h-44 w-44 rounded-full border-2 border-[#C5A059] object-cover"
            />
          </div>
          <div className="space-y-4 md:col-span-8">
            <p className="text-xs font-semibold tracking-wider text-[#7A591E] uppercase">
              {tBrand("proprietor")}
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#141210]">
              {tHome("aboutTitle")}
            </h2>
            <p className="text-sm leading-relaxed text-[#4A433D] sm:text-base">
              {tHome("aboutBody")}
            </p>
            <p className="text-sm font-medium text-[#722F37]">
              {getLocalizedValue(siteSettings.tagline, typedLocale).value}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild>
                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {tHome("heroSecondaryCta")}
                </a>
              </Button>
              <Button asChild variant="outlineDark">
                <Link href="/jewellery">{tHome("heroPrimaryCta")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
