"use client";

import { useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/types/locale";

export function PromoShowcase({
  locale,
  title,
  subtitle,
  note,
  playLabel,
  pauseLabel,
}: {
  locale: AppLocale;
  title: string;
  subtitle: string;
  note: string;
  playLabel: string;
  pauseLabel: string;
}) {
  const [promoPlaying, setPromoPlaying] = useState(false);

  const posterSrc =
    locale === "te"
      ? "/images/brand/promo-showcase-te.svg"
      : "/images/brand/promo-showcase-en.svg";

  return (
    <section className="bg-[#141210] px-4 py-14 text-[#FAF7F0] sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl font-semibold text-[#C5A059] sm:text-3xl">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#FAF7F0]/80 sm:text-base">
            {subtitle}
          </p>
          <p className="mt-3 text-xs text-[#FAF7F0]/65">{note}</p>
          <Button
            type="button"
            onClick={() => setPromoPlaying((prev) => !prev)}
            className="mt-6"
          >
            {promoPlaying ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                {pauseLabel}
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                {playLabel}
              </>
            )}
          </Button>
        </div>

        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-2xl border border-[#C5A059]/40 bg-[#1E1B18]">
            <Image
              src={posterSrc}
              alt={title}
              width={1200}
              height={540}
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="h-auto w-full object-cover"
            />
            {promoPlaying && (
              <div className="border-t border-[#C5A059]/30 bg-[#141210]/90 px-4 py-2.5 text-xs text-[#C5A059]">
                {locale === "te"
                  ? "ఫేజ్ 2 పోస్టర్ ప్రివ్యూ — ప్రీ-రెండర్డ్ Remotion MP4/WebM వీడియో ఫేజ్ 5లో అనుసంధానించబడుతుంది."
                  : "Phase 2 Poster Showcase Preview — Pre-rendered Remotion MP4/WebM video integrates in Phase 5."}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
