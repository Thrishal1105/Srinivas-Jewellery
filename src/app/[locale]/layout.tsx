import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { inter, notoSansTelugu, playfairDisplay } from "@/lib/fonts";
import { MotionProvider } from "@/components/animations/MotionProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { GoogleAnalyticsTracker } from "@/features/analytics/GoogleAnalyticsTracker";
import { getPublicRobotsMeta, getSiteUrl } from "@/lib/seo";
import { getNavigationDataService } from "@/server/services/content-service";
import type { AppLocale } from "@/types/locale";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "meta" });
  const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim();

  return {
    metadataBase: getSiteUrl(),
    title: t("title"),
    description: t("description"),
    robots: getPublicRobotsMeta(),
    ...(gscVerification ? { verification: { google: gscVerification } } : {}),
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: "/en",
        te: "/te",
        "x-default": "/en",
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;
  const [messages, navData] = await Promise.all([
    getMessages(),
    getNavigationDataService(),
  ]);

  const clientNamespaces = [
    "nav",
    "brand",
    "common",
    "catalogue",
    "availability",
    "occasions",
    "pdp",
    "wishlist",
  ] as const;
  const clientMessages = Object.fromEntries(
    clientNamespaces
      .filter((ns) => ns in (messages as Record<string, unknown>))
      .map((ns) => [ns, (messages as Record<string, unknown>)[ns]]),
  );

  return (
    <html
      lang={locale}
      className={`${playfairDisplay.variable} ${inter.variable} ${notoSansTelugu.variable}`}
    >
      <body className="min-h-screen bg-[#FAF7F0] text-[#141210] antialiased selection:bg-[#C5A059] selection:text-[#141210]">
        <NextIntlClientProvider messages={clientMessages}>
          <MotionProvider>
            <div className="flex min-h-screen flex-col">
              <SiteHeader
                locale={typedLocale}
                materials={navData.materials}
                categories={navData.categories}
                collections={navData.collections}
                siteSettings={navData.siteSettings}
              />
              <div className="flex-1">{children}</div>
              <SiteFooter
                locale={typedLocale}
                categories={navData.categories}
                siteSettings={navData.siteSettings}
              />
              <FloatingWhatsApp whatsappNumber={navData.siteSettings.whatsappNumber} locale={typedLocale} />
              <GoogleAnalyticsTracker locale={typedLocale} />
            </div>
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
