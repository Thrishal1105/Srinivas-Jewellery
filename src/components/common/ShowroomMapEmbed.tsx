import { MapPin } from "lucide-react";
import { sanitizeGoogleMapsEmbedUrl } from "@/lib/validation/maps";

interface ShowroomMapEmbedProps {
  embedUrl?: string | null;
  businessName: string;
  address: string;
  frameTitle: string;
  fallbackHint: string;
  landmarkHeading?: string;
}

/**
 * Renders a CSP-compliant Google Maps iframe when a verified HTTPS embed URL is configured,
 * otherwise displays an accessible bilingual showroom location card.
 */
export function ShowroomMapEmbed({
  embedUrl,
  businessName,
  address,
  frameTitle,
  fallbackHint,
  landmarkHeading,
}: ShowroomMapEmbedProps) {
  const safeEmbedUrl = sanitizeGoogleMapsEmbedUrl(embedUrl);

  if (safeEmbedUrl) {
    return (
      <div className="aspect-4/3 min-h-[280px] w-full overflow-hidden rounded-2xl border border-[#E8E1D5] bg-[#FAF7F0] sm:min-h-[340px]">
        <iframe
          src={safeEmbedUrl}
          title={frameTitle}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E8E1D5] bg-[#FAF7F0] p-8 text-center">
      <MapPin className="h-10 w-10 text-[#722F37]" aria-hidden="true" />
      <p className="mt-3 font-display text-lg font-semibold text-[#141210]">
        {landmarkHeading ?? businessName}
      </p>
      <p className="mt-1 text-sm text-[#4A433D]">{address}</p>
      <p className="mt-3 text-xs text-[#7A591E]">{fallbackHint}</p>
    </div>
  );
}
