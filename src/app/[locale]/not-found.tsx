import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function LocaleNotFound() {
  const t = useTranslations("common");

  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center bg-[#FAF7F0] px-4 py-16 text-center text-[#141210]">
      <p className="text-xs font-semibold tracking-widest text-[#7A591E] uppercase">
        404
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold">
        {t("notFoundTitle")}
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#4A433D]">
        {t("notFoundDesc")}
      </p>
      <Link
        href="/"
        className="mt-6 rounded-md bg-[#141210] px-5 py-2.5 text-sm font-medium text-[#FAF7F0] hover:bg-[#722F37]"
      >
        {t("returnHome")}
      </Link>
    </main>
  );
}
