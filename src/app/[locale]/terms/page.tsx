import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { AppLocale } from "@/types/locale";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return {
    title: t("termsTitle"),
    description: t("termsIntro"),
    alternates: {
      canonical: `/${locale}/terms`,
      languages: { en: "/en/terms", te: "/te/terms", "x-default": "/en/terms" },
    },
  };
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;
  const tPages = await getTranslations({ locale, namespace: "pages" });

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-[#141210]">
        {tPages("termsTitle")}
      </h1>
      <p className="mt-3 text-base text-[#4A433D]">{tPages("termsIntro")}</p>

      <div className="mt-8 space-y-6 rounded-2xl border border-[#E8E1D5] bg-white p-6 text-sm leading-relaxed text-[#4A433D] sm:p-8">
        {typedLocale === "te" ? (
          <>
            <p>
              <strong>1. కేటలాగ్ & విచారణ విధానం:</strong> వెబ్‌సైట్‌లో చూపిన ఆభరణాలు కేవలం విచారణ కోసం మాత్రమే. తుది ధర, లభ్యత మరియు తయారీ వివరాలు వాట్సాప్ లేదా షోరూమ్‌లో నిర్ధారించబడతాయి.
            </p>
            <p>
              <strong>2. లోహపు ధరలు:</strong> హోమ్‌పేజీలో చూపబడిన 22K, 24K బంగారం మరియు వెండి ధరలు అప్‌డేట్ సమయంతో కూడిన సూచనప్రాయ షోరూమ్ ధరలు మాత్రమే.
            </p>
          </>
        ) : (
          <>
            <p>
              <strong>1. Catalogue & Enquiry Platform:</strong> Displayed jewellery pieces represent showroom and made-to-order designs. Final weight, stone specification, availability, and pricing are confirmed personally via WhatsApp or at our Wanaparthy showroom.
            </p>
            <p>
              <strong>2. Indicative Metal Rates:</strong> Gold (22K/24K) and silver rates displayed in the homepage announcement bar carry an explicit update timestamp and are indicative store rates rather than live commodity feeds.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
