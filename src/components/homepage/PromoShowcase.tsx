"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Pause, Play, Sparkles } from "lucide-react";
import { buildCloudinaryUrl, buildCloudinaryVideoPoster } from "@/lib/cloudinary/urls";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/types/locale";

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function PromoShowcase({
  locale,
  title,
  subtitle,
  note,
  playLabel,
  pauseLabel,
  videoUrl = null,
  posterUrl = null,
  isAiPromotional = false,
}: {
  locale: AppLocale;
  title: string;
  subtitle: string;
  note: string;
  playLabel: string;
  pauseLabel: string;
  videoUrl?: string | null;
  posterUrl?: string | null;
  isAiPromotional?: boolean;
}) {
  const [promoPlaying, setPromoPlaying] = useState(false);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );

  const fallbackPosterSrc =
    locale === "te"
      ? "/images/brand/promo-showcase-te.svg"
      : "/images/brand/promo-showcase-en.svg";

  const resolvedPoster =
    posterUrl ||
    (videoUrl ? buildCloudinaryVideoPoster(videoUrl) : null) ||
    fallbackPosterSrc;

  return (
    <section className="bg-[#141210] px-4 py-14 text-[#FAF7F0] sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          {isAiPromotional && (
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/45 bg-[#C5A059]/10 px-3 py-1 text-[11px] font-medium text-[#C5A059]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {locale === "te"
                ? "AI ప్రమోషనల్ దృశ్య ప్రదర్శన"
                : "AI Promotional Showcase Concept"}
            </span>
          )}
          <h2 className="font-display text-2xl font-semibold text-[#C5A059] sm:text-3xl">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#FAF7F0]/80 sm:text-base">
            {subtitle}
          </p>
          <p className="mt-3 text-xs text-[#FAF7F0]/65">{note}</p>
          <Button
            type="button"
            data-testid="promo-showcase-toggle"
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
            {promoPlaying && videoUrl && !prefersReducedMotion ? (
              <video
                src={buildCloudinaryUrl(videoUrl, "video")}
                poster={resolvedPoster}
                autoPlay
                controls
                muted
                playsInline
                preload="metadata"
                aria-label={title}
                data-testid="promo-showcase-video"
                className="aspect-video w-full bg-[#141210] object-cover"
              >
                {subtitle}
              </video>
            ) : (
              <Image
                src={resolvedPoster}
                alt={title}
                width={1200}
                height={540}
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="h-auto w-full object-cover"
              />
            )}

            {promoPlaying && (!videoUrl || prefersReducedMotion) && (
              <div
                data-testid="promo-showcase-notice"
                className="border-t border-[#C5A059]/30 bg-[#141210]/90 px-4 py-2.5 text-xs text-[#C5A059]"
              >
                {prefersReducedMotion
                  ? locale === "te"
                    ? "మీరు తక్కువ కదలిక ప్రాధాన్యత ఎంచుకున్నందున వీడియో పోస్టర్‌గా ప్రదర్శించబడుతోంది."
                    : "Reduced-motion preference detected — showing static promotional showcase poster."
                  : locale === "te"
                    ? "ప్రీ-రెండర్డ్ Remotion ప్రమోషనల్ వీడియో (Admin → Homepage → promo_video) ద్వారా అటాచ్ చేసిన తర్వాత ఇక్కడ ప్లే అవుతుంది."
                    : "Pre-rendered Remotion showcase ready — attach rendered Cloudinary MP4/WebM via Admin → Homepage (promo_video)."}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
