"use client";

import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { SITE_SETTINGS } from "@/features/catalogue/sample-data";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export function FloatingWhatsApp() {
  const t = useTranslations("common");
  const href = buildGeneralWhatsAppUrl(SITE_SETTINGS.whatsappNumber);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsappFloatLabel")}
      data-testid="floating-whatsapp-button"
      className="fixed right-5 bottom-5 z-40 inline-flex h-13 items-center gap-2 rounded-full bg-[#1B5E20] px-4 text-sm font-semibold text-white shadow-xl ring-2 ring-[#C5A059]/70 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">{t("whatsappFloatLabel")}</span>
    </a>
  );
}
