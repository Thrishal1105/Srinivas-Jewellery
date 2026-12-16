import { getTranslations } from "next-intl/server";
import { getLatestMetalRatesService } from "@/server/services/content-service";
import type { AppLocale } from "@/types/locale";

export async function AnnouncementBar({ locale }: { locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: "announcement" });
  const rates = await getLatestMetalRatesService();

  const gold22k = rates.find((r) => r.metalType === "gold_22k");
  const gold24k = rates.find((r) => r.metalType === "gold_24k");
  const silver = rates.find((r) => r.metalType === "silver");

  if (!gold22k && !gold24k && !silver) {
    return null;
  }

  const updatedDate = gold22k
    ? new Intl.DateTimeFormat(locale === "te" ? "te-IN" : "en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      }).format(new Date(gold22k.recordedAt))
    : "";

  return (
    <aside
      aria-label={t("label")}
      data-testid="metal-rates-announcement-bar"
      className="border-b border-[#C5A059]/30 bg-[#141210] px-4 py-2 text-xs text-[#FAF7F0]"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="rounded bg-[#C5A059]/20 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#C5A059] uppercase">
            {t("sampleTag")}
          </span>
          <span className="font-medium text-[#C5A059]">{t("label")}:</span>
          {gold22k && (
            <span>
              <strong className="font-semibold">{t("gold22k")}:</strong> ₹
              {gold22k.rateInr.toLocaleString("en-IN")}
              {t("perGram")}
            </span>
          )}
          {gold24k && (
            <span>
              <strong className="font-semibold">{t("gold24k")}:</strong> ₹
              {gold24k.rateInr.toLocaleString("en-IN")}
              {t("perGram")}
            </span>
          )}
          {silver && (
            <span>
              <strong className="font-semibold">{t("silver")}:</strong> ₹
              {silver.rateInr.toLocaleString("en-IN")}
              {t("perGram")}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 text-[11px] text-[#FAF7F0]/75">
          <span>
            {t("updatedPrefix")} {updatedDate} IST
          </span>
          <span className="hidden sm:inline">•</span>
          <span>{t("disclaimer")}</span>
        </div>
      </div>
    </aside>
  );
}
