"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { buildCloudinaryUrl } from "@/lib/cloudinary/urls";

export function ProductZoomModal({
  imageUrl,
  alt,
  title,
  closeLabel,
  onClose,
}: {
  imageUrl: string;
  alt: string;
  title: string;
  closeLabel: string;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-[#FAF7F0] p-3"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="absolute top-4 right-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#141210] text-[#FAF7F0]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="relative aspect-[4/5] max-h-[82vh] w-full">
          <Image
            src={buildCloudinaryUrl(imageUrl, "zoom")}
            alt={alt}
            fill
            sizes="90vw"
            className="object-contain"
          />
        </div>
      </div>
    </div>
  );
}
