export type CloudinaryPreset = "thumb" | "display" | "zoom" | "banner" | "video";

const PRESET_TRANSFORMS: Record<CloudinaryPreset, string> = {
  thumb: "c_fill,w_480,h_600,f_auto,q_auto:good",
  display: "c_limit,w_1000,f_auto,q_auto:best",
  zoom: "c_limit,w_1800,f_auto,q_auto:best",
  banner: "c_fill,w_1600,f_auto,q_auto:good",
  video: "vc_auto,q_auto:good,w_1280",
};

export function buildCloudinaryUrl(
  secureUrl: string,
  preset: CloudinaryPreset = "display",
): string {
  if (!secureUrl.startsWith("https://res.cloudinary.com/")) {
    return secureUrl;
  }

  const marker = "/upload/";
  const idx = secureUrl.indexOf(marker);
  if (idx === -1) return secureUrl;

  const transform = PRESET_TRANSFORMS[preset];
  const prefix = secureUrl.slice(0, idx + marker.length);
  const rest = secureUrl.slice(idx + marker.length);
  // Avoid double-inserting transformations if already parameterized
  if (/^(c_|w_|h_|f_|q_|vc_)/.test(rest)) {
    return secureUrl;
  }
  return `${prefix}${transform}/${rest}`;
}

export function buildCloudinaryVideoPoster(secureUrl: string): string {
  if (!secureUrl.startsWith("https://res.cloudinary.com/")) {
    return "/images/brand/promo-showcase-en.svg";
  }
  const marker = "/video/upload/";
  const idx = secureUrl.indexOf(marker);
  if (idx === -1) return "/images/brand/promo-showcase-en.svg";

  const transformed = buildCloudinaryUrl(secureUrl, "banner");
  return transformed.replace(/\.(mp4|webm|mov)(\?.*)?$/i, ".jpg");
}
