import type { Metadata } from "next";

export function getSiteUrl(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    try {
      return new URL(raw);
    } catch {
      // Fallback to safe local URL when invalid env string is provided
    }
  }
  return new URL("http://localhost:3000");
}

export function isPublicIndexingEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
}

export function getPublicRobotsMeta(
  forceNoindex = false,
): NonNullable<Metadata["robots"]> {
  if (forceNoindex || !isPublicIndexingEnabled()) {
    return { index: false, follow: false };
  }
  return { index: true, follow: true };
}
