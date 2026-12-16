import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hammer, MessageCircle, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { buildCustomRepairWhatsAppUrl } from "@/lib/whatsapp";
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
    title: t("servicesTitle"),
    description: t("servicesIntro"),
    alternates: {
      canonical: `/${locale}/services`,
      languages: { en: "/en/services", te: "/te/services", "x-default": "/en/services" },
    },
  };
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;
  const tPages = await getTranslations({ locale, namespace: "pages" });
  const tHome = await getTranslations({ locale, namespace: "home" });
  const siteSettings = await getSiteSettingsService();

  const customWa = buildCustomRepairWhatsAppUrl(siteSettings.whatsappNumber);

  const serviceCards =
    typedLocale === "te"
      ? [
          {
            icon: Hammer,
            title: "ఆర్డర్ పై బంగారు & వెండి తయారీ",
            desc: "22K (916) BIS హాల్‌మార్క్ బంగారు ఆభరణాలు, పెళ్లి హారాలు, గాజులు మరియు వెండి వస్తువులు మీ డిజైన్ ప్రకారం ఆర్డర్ పై తయారు చేయబడును.",
          },
          {
            icon: Wrench,
            title: "ఆభరణాల మరమ్మత్తు & సర్వీస్",
            desc: "విరిగిన గొలుసులు, ఉంగరాల సైజు మార్పు, రాళ్ల అమరిక మరియు మెరుగు పాలిషింగ్ సేవలు.",
          },
          {
            icon: Sparkles,
            title: "వినూత్న & సాంప్రదాయ డిజైన్లు",
            desc: "తెలంగాణ సాంప్రదాయ టెంపుల్ నగిషీతో పాటు సమకాలీన వజ్ర, ప్లాటినం నమూనాలు.",
          },
          {
            icon: ShieldCheck,
            title: "పారదర్శక బరువు & సంప్రదింపు",
            desc: "షోరూమ్‌లో లేదా వాట్సాప్ ద్వారా బరువు, తయారీ సమయం మరియు ధరల పై స్పష్టమైన సమాచారం.",
          },
        ]
      : [
          {
            icon: Hammer,
            title: "Custom Gold & Silver Making",
            desc: "Custom 22K (916) BIS hallmarked gold jewellery, bridal harams, bangles, mangalsutras, and ceremonial silver ornaments crafted to order.",
          },
          {
            icon: Wrench,
            title: "Jewellery Repairs & Restoration",
            desc: "Careful soldering, chain repair, ring/bangle resizing, stone tightening, and professional polishing.",
          },
          {
            icon: Sparkles,
            title: "Traditional & Unique Designs",
            desc: "Heritage South Indian temple work alongside contemporary diamond and platinum inspirations.",
          },
          {
            icon: ShieldCheck,
            title: "Transparent Weight & Consultation",
            desc: "Clear guidance on approximate weight, crafting timelines, and live pricing directly via WhatsApp or showroom visit.",
          },
        ];

  return (
    <main>
      <div className="bg-[#141210] px-4 py-12 text-[#FAF7F0] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <h1 className="font-display text-3xl font-semibold text-[#C5A059] sm:text-4xl">
            {tPages("servicesTitle")}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#FAF7F0]/80 sm:text-base">
            {tPages("servicesIntro")}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {serviceCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-2xl border border-[#E8E1D5] bg-white p-6"
              >
                <Icon className="h-6 w-6 text-[#9A742E]" aria-hidden="true" />
                <h2 className="mt-3 font-display text-xl font-semibold text-[#141210]">
                  {card.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4A433D]">
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#722F37] p-6 text-[#FAF7F0] sm:p-8">
          <div>
            <h2 className="font-display text-2xl font-semibold">
              {tHome("servicesTitle")}
            </h2>
            <p className="mt-1 text-sm text-[#FAF7F0]/90">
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
      </div>
    </main>
  );
}
