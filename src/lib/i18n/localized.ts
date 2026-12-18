import type { LocalizedText } from "@/types/catalogue";
import type { AppLocale } from "@/types/locale";

export const DEFAULT_CATALOGUE_PAGE_SIZE = 24;
export const DEFAULT_WHATSAPP_NUMBER = "919603842224";

export const DEFAULT_MATERIAL_NAMES: Record<string, LocalizedText> = {
  gold: { en: "Gold", te: "బంగారం" },
  silver: { en: "Silver", te: "వెండి" },
  platinum: { en: "Platinum", te: "ప్లాటినం" },
  diamond: { en: "Diamond", te: "వజ్రాలు" },
  artificial: { en: "Artificial Jewellery", te: "ఆర్టిఫిషియల్" },
};

export const DEFAULT_CATEGORY_NAMES: Record<string, LocalizedText> = {
  necklaces: { en: "Necklaces", te: "నెక్లెస్‌లు" },
  bangles: { en: "Bangles", te: "గాజులు" },
  rings: { en: "Rings", te: "ఉంగరాలు" },
  earrings: { en: "Earrings", te: "చెవిదిద్దులు" },
  chains: { en: "Chains", te: "గొలుసులు" },
  bracelets: { en: "Bracelets", te: "బ్రాస్లెట్స్" },
  pendants: { en: "Pendants", te: "లాకెట్లు" },
  mangalsutras: { en: "Mangalsutras", te: "మంగళసూత్రాలు" },
  anklets: { en: "Anklets", te: "పట్టీలు" },
  "nose-pins": { en: "Nose Pins", te: "ముక్కుపుడకలు" },
  "bridal-sets": { en: "Bridal Sets", te: "పెళ్లి సెట్స్" },
  "custom-orders": { en: "Custom Orders", te: "కస్టమ్ ఆర్డర్లు" },
  "pooja-items": { en: "Pooja Items", te: "పూజా సామాగ్రి" },
};

export function getLocalizedValue(
  text: LocalizedText,
  locale: AppLocale,
): { value: string; isFallback: boolean } {
  if (locale === "te") {
    if (text.te && text.te.trim().length > 0) {
      return { value: text.te, isFallback: false };
    }
    return { value: text.en, isFallback: true };
  }
  return { value: text.en, isFallback: false };
}

export function formatSlugLabel(
  slug: string,
  locale: AppLocale,
  map?: Record<string, LocalizedText>,
): string {
  const hit = map?.[slug];
  if (hit) return getLocalizedValue(hit, locale).value;
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
