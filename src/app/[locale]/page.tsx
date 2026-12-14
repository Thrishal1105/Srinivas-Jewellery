import NextLink from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Globe, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { BRAND_COLOURS } from "@/lib/design-tokens";

const PALETTE_SWATCHES = [
  { name: "Obsidian", hex: BRAND_COLOURS.obsidian, darkText: false },
  { name: "Gold", hex: BRAND_COLOURS.gold, darkText: true },
  { name: "Ivory", hex: BRAND_COLOURS.ivory, darkText: true },
  { name: "Maroon", hex: BRAND_COLOURS.maroon, darkText: false },
  { name: "White", hex: BRAND_COLOURS.white, darkText: true },
] as const;

export default async function PhaseOneVerificationHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tHeader = await getTranslations("header");
  const tHero = await getTranslations("setupHero");
  const tPreview = await getTranslations("tokensPreview");

  const nextLocale = locale === "en" ? "te" : "en";

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#141210]">
      <header className="border-b border-[#C5A059]/25 bg-[#141210] text-[#FAF7F0]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-semibold tracking-wide text-[#C5A059] sm:text-xl">
              {tHeader("brandName")}
            </p>
            <p className="text-xs text-[#FAF7F0]/75">{tHeader("location")}</p>
          </div>

          <nav
            aria-label={tHeader("switchLanguageLabel")}
            className="flex shrink-0 items-center gap-2"
          >
            <Globe className="hidden h-4 w-4 text-[#C5A059] sm:block" aria-hidden="true" />
            <Link
              href="/"
              locale="en"
              className={`rounded px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059] ${
                locale === "en"
                  ? "bg-[#C5A059] text-[#141210]"
                  : "border border-[#C5A059]/40 text-[#FAF7F0] hover:bg-[#C5A059]/15"
              }`}
            >
              {tHeader("english")}
            </Link>
            <Link
              href="/"
              locale="te"
              className={`rounded px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059] ${
                locale === "te"
                  ? "bg-[#C5A059] text-[#141210]"
                  : "border border-[#C5A059]/40 text-[#FAF7F0] hover:bg-[#C5A059]/15"
              }`}
            >
              {tHeader("telugu")}
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Dark Cinematic Hero Surface */}
        <section className="bg-[#141210] px-4 py-16 text-[#FAF7F0] sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C5A059]/40 bg-[#C5A059]/10 px-4 py-1.5 text-xs font-medium tracking-wide text-[#C5A059]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {tHero("badge")}
            </span>

            <h1 className="mt-6 font-display text-3xl leading-tight font-semibold tracking-tight text-white sm:text-5xl">
              {tHero("headline")}
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#FAF7F0]/80 sm:text-lg">
              {tHero("subheadline")}
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/" locale={nextLocale}>
                  {tHero("primaryAction")}
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <NextLink href="/admin">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {tHero("secondaryAction")}
                </NextLink>
              </Button>
            </div>
          </div>
        </section>

        {/* Light Ivory Catalogue Surface Verification */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold text-[#141210] sm:text-3xl">
              {tPreview("sectionTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A433D] sm:text-base">
              {tPreview("sectionSubtitle")}
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-[#E8E1D5] bg-white p-6 shadow-xs">
              <h3 className="text-sm font-semibold tracking-wider text-[#722F37] uppercase">
                {tPreview("paletteLabel")}
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                {PALETTE_SWATCHES.map((swatch) => (
                  <div
                    key={swatch.name}
                    className="rounded-lg border border-[#E8E1D5] p-3 text-center"
                    style={{
                      backgroundColor: swatch.hex,
                      color: swatch.darkText ? "#141210" : "#FAF7F0",
                    }}
                  >
                    <p className="text-xs font-semibold">{swatch.name}</p>
                    <p className="mt-1 font-mono text-[11px] opacity-85">
                      {swatch.hex}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E8E1D5] bg-white p-6 shadow-xs">
              <h3 className="text-sm font-semibold tracking-wider text-[#722F37] uppercase">
                {tPreview("typographyLabel")}
              </h3>
              <div className="mt-4 space-y-3">
                <p className="font-display text-xl font-semibold text-[#141210]">
                  Playfair Display — Luxury Editorial Heading
                </p>
                <p className="text-sm leading-relaxed text-[#4A433D]">
                  Inter — Clean readable body copy for specifications, filters, and accessibility.
                </p>
                <p className="font-telugu text-base leading-relaxed font-medium text-[#722F37]">
                  {tPreview("teluguSample")}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-lg border border-[#C5A059]/40 bg-white px-5 py-4 text-sm text-[#4A433D]">
            {tPreview("statusNote")}
          </div>
        </section>
      </main>
    </div>
  );
}
