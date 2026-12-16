import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getLocalizedValue } from "@/features/catalogue/query";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import type { CategoryItem, SiteSettings } from "@/types/catalogue";
import type { AppLocale } from "@/types/locale";

export async function SiteFooter({
  locale,
  categories,
  siteSettings,
}: {
  locale: AppLocale;
  categories: CategoryItem[];
  siteSettings: SiteSettings;
}) {
  const tFooter = await getTranslations({ locale, namespace: "footer" });
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const tBrand = await getTranslations({ locale, namespace: "brand" });

  const whatsappUrl = buildGeneralWhatsAppUrl(siteSettings.whatsappNumber);

  return (
    <footer className="border-t border-[#C5A059]/30 bg-[#141210] text-[#FAF7F0]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <Image
              src={siteSettings.logoUrl}
              alt={tBrand("name")}
              width={48}
              height={48}
              className="h-12 w-12 rounded-full border border-[#C5A059] object-cover"
            />
            <div>
              <p className="font-display text-lg font-semibold text-[#C5A059]">
                {getLocalizedValue(siteSettings.businessName, locale).value}
              </p>
              <p className="text-xs text-[#FAF7F0]/75">
                {getLocalizedValue(siteSettings.proprietor, locale).value}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-[#FAF7F0]/80">
            {getLocalizedValue(siteSettings.tagline, locale).value}
          </p>
          <p className="mt-3 text-xs text-[#C5A059]/90">
            {tFooter("catalogueNote")}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-wider text-[#C5A059] uppercase">
            {tFooter("quickLinks")}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#FAF7F0]/80">
            <li>
              <Link href="/jewellery" className="hover:text-[#C5A059]">
                {tNav("viewAllJewellery")}
              </Link>
            </li>
            <li>
              <Link href="/collections" className="hover:text-[#C5A059]">
                {tNav("collections")}
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#C5A059]">
                {tNav("about")}
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-[#C5A059]">
                {tNav("services")}
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#C5A059]">
                {tNav("contact")}
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="hover:text-[#C5A059]">
                {tNav("wishlist")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-wider text-[#C5A059] uppercase">
            {tFooter("categories")}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#FAF7F0]/80">
            {categories.slice(0, 6).map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/category/${cat.slug}`}
                  className="hover:text-[#C5A059]"
                >
                  {getLocalizedValue(cat.name, locale).value}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-wider text-[#C5A059] uppercase">
            {tFooter("visitUs")}
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-[#FAF7F0]/85">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A059]" aria-hidden="true" />
              <span>{tBrand("address")}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#C5A059]" aria-hidden="true" />
              <span>
                {tFooter("phoneLabel")}: {siteSettings.phoneDisplay}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <MessageCircle className="h-4 w-4 shrink-0 text-[#C5A059]" aria-hidden="true" />
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#C5A059]/60 underline-offset-4 hover:text-[#C5A059]"
              >
                {tFooter("whatsappLabel")}: +91 96038 42224
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-[#C5A059]" aria-hidden="true" />
              <span>{tBrand("hours")}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#C5A059]/20 px-4 py-5 text-xs text-[#FAF7F0]/70 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p>© {new Date().getFullYear()} {tFooter("copyright")}</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-[#C5A059]">
              {tFooter("privacy")}
            </Link>
            <Link href="/terms" className="hover:text-[#C5A059]">
              {tFooter("terms")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
