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
    title: t("privacyTitle"),
    description: t("privacyIntro"),
    alternates: {
      canonical: `/${locale}/privacy-policy`,
      languages: {
        en: "/en/privacy-policy",
        te: "/te/privacy-policy",
        "x-default": "/en/privacy-policy",
      },
    },
  };
}

export default async function PrivacyPolicyPage({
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
        {tPages("privacyTitle")}
      </h1>
      <p className="mt-3 text-base text-[#4A433D]">{tPages("privacyIntro")}</p>

      <div className="mt-8 space-y-6 rounded-2xl border border-[#E8E1D5] bg-white p-6 text-sm leading-relaxed text-[#4A433D] sm:p-8">
        {typedLocale === "te" ? (
          <>
            <p>
              <strong>1. కస్టమర్ ఖాతాలు లేవు:</strong> ఈ వెబ్‌సైట్‌కు కస్టమర్ లాగిన్, నమోదు లేదా ఆన్‌లైన్ చెల్లింపులు అవసరం లేదు.
            </p>
            <p>
              <strong>2. బ్రౌజర్ విష్‌లిస్ట్ నిల్వ:</strong> మీ విష్‌లిస్ట్ కేవలం మీ బ్రౌజర్ <code>localStorage</code> లోనే నిల్వ చేయబడుతుంది మరియు సర్వర్ డేటాబేస్‌లో సేవ్ చేయబడదు.
            </p>
            <p>
              <strong>3. వాట్సాప్ విచారణలు:</strong> మీరు వాట్సాప్ బటన్ నొక్కినప్పుడు ఉత్పత్తి పేరు, SKU మరియు లింక్‌తో వాట్సాప్ సందేశం తెరుచుకుంటుంది.
            </p>
          </>
        ) : (
          <>
            <p>
              <strong>1. No Customer Accounts or Payments:</strong> Srinivasa Jewellery & Works operates as an enquiry-based catalogue without customer registration, shopping carts, or online payment gateways.
            </p>
            <p>
              <strong>2. Local Wishlist Storage:</strong> Items saved to your wishlist are stored strictly inside your own browser&apos;s <code>localStorage</code> and are never transmitted to or stored in a user database.
            </p>
            <p>
              <strong>3. WhatsApp Enquiries & Analytics:</strong> Clicking a WhatsApp enquiry link opens WhatsApp directly with the product title, SKU, and URL. Website analytics measure aggregate traffic and click events without personal customer messages or PII.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
