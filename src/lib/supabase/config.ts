export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && anonKey && url.startsWith("https://"));
}

export function getSupabasePublicConfig(): SupabasePublicConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

  if (!url || !anonKey) {
    throw new Error(
      "Supabase public environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY) are not configured.",
    );
  }

  return { url, anonKey };
}

export function shouldUseDevFixtures(): boolean {
  if (process.env.USE_SAMPLE_FIXTURES === "true") {
    return process.env.VERCEL_ENV !== "production";
  }
  if (isSupabaseConfigured()) {
    return false;
  }
  if (
    process.env.VERCEL_ENV === "production" ||
    process.env.REQUIRE_LIVE_DB === "true"
  ) {
    return false;
  }
  return true;
}

export function isPreMigrationOrOfflineError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: string; message?: string; details?: string };
  if (e.code === "PGRST205") return true;
  const msg = `${e.message ?? ""} ${e.details ?? ""}`.toLowerCase();
  return msg.includes("fetch failed") || msg.includes("enotfound");
}

export async function withDevFixtureFallback<T>(
  liveQuery: () => Promise<T>,
  devFallback: () => T,
): Promise<T> {
  if (shouldUseDevFixtures()) {
    return devFallback();
  }
  try {
    return await liveQuery();
  } catch (err) {
    if (
      process.env.VERCEL_ENV !== "production" &&
      process.env.REQUIRE_LIVE_DB !== "true" &&
      isPreMigrationOrOfflineError(err)
    ) {
      return devFallback();
    }
    throw err;
  }
}
