import { setRequestLocale } from "next-intl/server";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { HomepageSections } from "@/components/homepage/HomepageSections";
import type { AppLocale } from "@/types/locale";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  return (
    <>
      <AnnouncementBar locale={typedLocale} />
      <HomepageSections locale={typedLocale} />
    </>
  );
}
