import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  catalogue: "catalogue",
  product: (slug: string) => `product:${slug}`,
  materials: "materials",
  categories: "categories",
  collections: "collections",
  homepage: "homepage",
  metalRates: "metal-rates",
  navigation: "navigation",
  pages: "pages",
  reviews: "reviews",
  siteSettings: "site-settings",
} as const;

export function safeRevalidateTags(tags: string[]) {
  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 });
    } catch {
      // Safe no-op outside active Next.js request/runtime contexts (e.g. Vitest)
    }
  }
}

export function safeRevalidatePaths(paths: string[]) {
  for (const path of paths) {
    try {
      revalidatePath(path);
    } catch {
      // Safe no-op outside active Next.js request/runtime contexts
    }
  }
}
