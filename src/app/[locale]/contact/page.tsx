import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { getSiteSettingsService } from "@/server/services/content-service";
import { Button } from "@/components/ui/button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return {
    title: t("contactTitle"),
    description: t("contactIntro"),
    alternates: {
      canonical: `/${locale}/contact`,
      languages: { en: "/en/contact", te: "/te/contact", "x-default": "/en/contact" },
    },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tPages = await getTranslations({ locale, namespace: "pages" });
  const tBrand = await getTranslations({ locale, namespace: "brand" });
  const tFooter = await getTranslations({ locale, namespace: "footer" });
  const tHome = await getTranslations({ locale, namespace: "home" });
  const siteSettings = await getSiteSettingsService();

  const waUrl = buildGeneralWhatsAppUrl(siteSettings.whatsappNumber);

  return (
    <main>
      <div className="bg-[#141210] px-4 py-12 text-[#FAF7F0] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <h1 className="font-display text-3xl font-semibold text-[#C5A059] sm:text-4xl">
            {tPages("contactTitle")}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#FAF7F0]/80 sm:text-base">
            {tPages("contactIntro")}
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:px-8">
        <div className="space-y-5 rounded-2xl border border-[#E8E1D5] bg-white p-6">
          <h2 className="font-display text-2xl font-semibold text-[#141210]">
            {tBrand("name")}
          </h2>
          <p className="text-xs font-semibold tracking-wider text-[#7A591E] uppercase">
            {tBrand("proprietor")}
          </p>

          <ul className="space-y-4 text-sm text-[#4A433D]">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#722F37]" aria-hidden="true" />
              <span>{tBrand("address")}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-5 w-5 shrink-0 text-[#722F37]" aria-hidden="true" />
              <span>
                {tFooter("phoneLabel")}: {siteSettings.phoneDisplay}
              </span>
            </li>
            <li className="flex items-center gap-3">
              <MessageCircle className="h-5 w-5 shrink-0 text-[#1B5E20]" aria-hidden="true" />
              <span>{tFooter("whatsappLabel")}: +91 96038 42224</span>
            </li>
            <li className="flex items-center gap-3">
              <Clock className="h-5 w-5 shrink-0 text-[#722F37]" aria-hidden="true" />
              <span>{tBrand("hours")}</span>
            </li>
          </ul>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <a href={waUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {tHome("heroSecondaryCta")}
              </a>
            </Button>
            <Button asChild variant="outlineDark">
              <a
                href={siteSettings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {tHome("directionsCta")}
              </a>
            </Button>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E8E1D5] bg-white p-8 text-center">
          <MapPin className="h-12 w-12 text-[#722F37]" aria-hidden="true" />
          <h2 className="mt-4 font-display text-xl font-semibold text-[#141210]">
            Shankar Ganj, Wanaparthy
          </h2>
          <p className="mt-2 text-sm text-[#4A433D]">{tBrand("address")}</p>
          <p className="mt-4 text-xs text-[#7A591E]">
            Interactive embedded map will be connected once verified Google Maps embed coordinates are supplied.
          </p>
        </div>
      </div>
    </main>
  );
}
