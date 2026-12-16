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
import { getPublicRobotsMeta, getSiteUrl } from "@/lib/seo";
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

  return {
    metadataBase: getSiteUrl(),
    title: t("title"),
    description: t("description"),
    robots: getPublicRobotsMeta(),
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
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${playfairDisplay.variable} ${inter.variable} ${notoSansTelugu.variable}`}
    >
      <body className="min-h-screen bg-[#FAF7F0] text-[#141210] antialiased selection:bg-[#C5A059] selection:text-[#141210]">
        <NextIntlClientProvider messages={messages}>
          <MotionProvider>
            <div className="flex min-h-screen flex-col">
              <SiteHeader locale={locale as AppLocale} />
              <div className="flex-1">{children}</div>
              <SiteFooter locale={locale as AppLocale} />
              <FloatingWhatsApp />
            </div>
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
