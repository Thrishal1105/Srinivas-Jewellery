import "server-only";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { sanitizeGoogleMapsEmbedUrl } from "@/lib/validation/maps";
import type {
  DbHomepageSectionRow,
  DbPublicMetalRateRow,
  DbSiteSettingsRow,
} from "@/lib/supabase/types";
import type {
  MetalRateEntry,
  ReviewItem,
  SiteSettings,
} from "@/types/catalogue";

export async function dbGetLatestMetalRates(): Promise<MetalRateEntry[]> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("public_metal_rates")
    .select("id, metal_type, rate_inr, unit, recorded_at")
    .order("recorded_at", { ascending: false })
    .limit(25);

  if (error) throw error;

  const latestByType = new Map<string, DbPublicMetalRateRow>();
  for (const row of (data ?? []) as DbPublicMetalRateRow[]) {
    if (!latestByType.has(row.metal_type)) {
      latestByType.set(row.metal_type, row);
    }
  }

  return (["gold_22k", "gold_24k", "silver"] as const)
    .map((type) => latestByType.get(type))
    .filter((item): item is DbPublicMetalRateRow => Boolean(item))
    .map((item) => ({
      metalType: item.metal_type,
      rateInr: Number(item.rate_inr),
      unit: "per_gram" as const,
      recordedAt: item.recorded_at,
    }));
}

export async function dbGetHomepageSections(): Promise<DbHomepageSectionRow[]> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("homepage_sections")
    .select(
      "id, section_key, section_type, title_en, title_te, subtitle_en, subtitle_te, content_json, media_id, display_order, is_enabled",
    )
    .eq("is_enabled", true)
    .order("display_order", { ascending: true });

  if (error) throw error;
  return (data ?? []) as DbHomepageSectionRow[];
}

export async function dbGetApprovedReviews(): Promise<ReviewItem[]> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("reviews")
    .select(
      "id, customer_name, rating, review_text_en, review_text_te, source, reviewed_at",
    )
    .eq("is_approved", true)
    .eq("permission_verified", true)
    .order("display_order", { ascending: true })
    .limit(12);

  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: String(row.id),
    customerName: String(row.customer_name ?? "Customer"),
    rating: (Number(row.rating) as 1 | 2 | 3 | 4 | 5) || 5,
    text: {
      en: String(row.review_text_en),
      te: row.review_text_te ? String(row.review_text_te) : null,
    },
    source: String(row.source),
    isSamplePlaceholder: String(row.source)
      .toLowerCase()
      .includes("sample"),
    reviewedAt: String(row.reviewed_at ?? ""),
  }));
}

export async function dbGetSiteSettings(): Promise<SiteSettings | null> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select(
      "*, public_media_library:logo_media_id ( secure_url )",
    )
    .eq("id", 1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as DbSiteSettingsRow & {
    public_media_library?: { secure_url?: string } | null;
  };
  const seoJson = row.default_seo_json ?? {};

  return {
    businessName: {
      en: row.business_name_en,
      te: row.business_name_te ?? row.business_name_en,
    },
    proprietor: {
      en: String(seoJson.proprietorEn ?? "Pro. Kalvakolu Srinivas Chari"),
      te: String(seoJson.proprietorTe ?? "ప్రొ॥ కల్వకోలు శ్రీనివాస్ చారి"),
    },
    logoUrl:
      row.public_media_library?.secure_url ?? "/images/brand/logo-emblem.webp",
    whatsappNumber: row.whatsapp_number,
    phoneDisplay: row.phone_display ?? "+91 99494 89374",
    address: {
      en:
        row.address_en ??
        "Beside Sai Hospital, Shankar Ganj, Wanaparthy, Telangana",
      te:
        row.address_te ??
        "సాయి హాస్పిటల్ ప్రక్కన, శంకర్ గంజ్, వనపర్తి, తెలంగాణ",
    },
    businessHours: {
      en: row.business_hours_en ?? "Mon – Sun: 10:00 AM – 7:00 PM",
      te: row.business_hours_te ?? "ప్రతి రోజు: ఉదయం 10:00 – సాయంత్రం 7:00",
    },
    googleMapsUrl:
      row.google_maps_link ??
      "https://maps.google.com/?q=Shankar+Ganj+Wanaparthy+Telangana",
    googleMapsEmbedUrl: sanitizeGoogleMapsEmbedUrl(row.google_maps_embed_url),
    googleBusinessProfileUrl:
      row.google_business_profile_url ??
      "https://maps.google.com/?q=Srinivas+Jewellery+Wanaparthy",
    socialLinks: {
      instagram: row.social_links_json?.instagram,
      facebook: row.social_links_json?.facebook,
      youtube: row.social_links_json?.youtube,
    },
    tagline: {
      en: String(seoJson.taglineEn ?? "Custom Gold & Silver Jewellery Crafted to Order"),
      te: String(
        seoJson.taglineTe ??
          "మా వద్ద బంగారం మరియు వెండి ఆభరణాలు ఆర్డర్ పై తయారు చేయబడును.",
      ),
    },
  };
}

export async function dbGetPageIntroBySlug(slug: string): Promise<{
  enTitle: string;
  teTitle: string | null;
  enIntro: string;
  teIntro: string | null;
} | null> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("pages")
    .select(
      "slug, status, page_translations ( locale, title, content_json, is_approved )",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const trs = (data.page_translations as Array<{
    locale: string;
    title: string;
    content_json: { intro?: string };
    is_approved: boolean;
  }>) ?? [];
  const en = trs.find((t) => t.locale === "en");
  const te = trs.find((t) => t.locale === "te" && t.is_approved);

  return {
    enTitle: en?.title ?? slug,
    teTitle: te?.title ?? null,
    enIntro: en?.content_json?.intro ?? "",
    teIntro: te?.content_json?.intro ?? null,
  };
}
