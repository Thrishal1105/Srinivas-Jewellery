const ALLOWED_MAPS_EMBED_HOSTS = new Set(["www.google.com"]);

/**
 * Safely extracts the `src` URL if an owner pastes a Google Maps `<iframe>` HTML snippet.
 * Never renders or evaluates HTML. Returns null when no `<iframe>` tag is present.
 */
export function extractIframeSrcAttribute(raw: string): string | null {
  const trimmed = raw.trim();
  if (!/<iframe\b/i.test(trimmed)) {
    return null;
  }
  const match = trimmed.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const extracted = (match?.[1] ?? match?.[2] ?? "").trim();
  return extracted || null;
}

/**
 * Validates and normalizes a Google Maps embed URL against an explicit HTTPS host/path allowlist.
 * Returns null if empty, malformed, containing raw HTML/quote characters, or pointing to any
 * unapproved host or non-embed path (preserving strict CSP `frame-src https://www.google.com`).
 */
export function sanitizeGoogleMapsEmbedUrl(
  raw: string | null | undefined,
): string | null {
  if (!raw || typeof raw !== "string") {
    return null;
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  const candidate = extractIframeSrcAttribute(trimmed) ?? trimmed;
  if (/["'<>\s]/.test(candidate)) {
    return null;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    if (!ALLOWED_MAPS_EMBED_HOSTS.has(parsed.hostname.toLowerCase())) {
      return null;
    }

    const isEmbedPath =
      parsed.pathname.startsWith("/maps/embed") ||
      (parsed.pathname === "/maps" && parsed.searchParams.get("output") === "embed");

    if (!isEmbedPath) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates general HTTPS links (Google Maps directions link / Google Business Profile review link).
 */
export function isSafeHttpsUrl(raw: string | null | undefined): boolean {
  if (!raw || typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || /["'<>\s]/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}
