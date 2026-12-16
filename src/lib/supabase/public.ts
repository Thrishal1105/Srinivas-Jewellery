import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "./config";

/**
 * Cookie-free anonymous Supabase client safe inside Next.js `unstable_cache`
 * and static generation (`generateStaticParams` / `sitemap.ts`).
 * Respects all RLS and public view column grants.
 */
export function createSupabasePublicClient() {
  const { url, anonKey } = getSupabasePublicConfig();
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
