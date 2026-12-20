const ACTION_LABELS: Record<string, string> = {
  "product.create": "Added a new jewellery item",
  "product.update": "Updated jewellery details",
  "product.publish": "Published jewellery to website",
  "product.draft": "Moved jewellery to draft",
  "product.archive": "Archived jewellery item",
  "product.restore": "Restored jewellery item",
  "product.bulk_publish": "Published selected jewellery",
  "product.bulk_draft": "Moved selected jewellery to draft",
  "product.bulk_archive": "Archived selected jewellery",
  "product.bulk_restore": "Restored selected jewellery",
  "product.bulk_assign_collection": "Added jewellery to a collection",
  "media.register": "Uploaded photo or video",
  "media.update": "Updated photo details",
  "media.delete": "Deleted unused photo or video",
  "metal_rate.create": "Updated daily metal rate",
  "site_settings.update": "Updated business settings",
  "homepage_section.update": "Updated homepage section",
  "homepage.reorder": "Reordered homepage sections",
  "page.update": "Updated website page",
  "navigation.save": "Updated website menu",
  "navigation.delete": "Removed menu link",
  "review.save": "Updated customer review",
  "review.delete": "Removed customer review",
  "translation.update": "Updated Telugu translation",
  "translation.approve": "Approved Telugu translation",
  "material.create": "Added a material",
  "material.update": "Updated material details",
  "category.create": "Added a category",
  "category.update": "Updated category details",
  "collection.create": "Added a collection",
  "collection.update": "Updated collection details",
  "import.bulk_start": "Started a bulk upload",
  "import.external_start": "Started an external import",
};

export function formatFriendlyAction(action: string): string {
  return (
    ACTION_LABELS[action] ??
    action
      .replace(/[._]/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase())
  );
}

export function getAdminBreadcrumb(pathname: string): { root: string; current: string } {
  const root = "Jewellery workspace";
  if (pathname === "/admin") return { root, current: "Overview" };
  if (pathname.startsWith("/admin/products/new")) return { root, current: "Add jewellery" };
  if (pathname.startsWith("/admin/products/")) return { root, current: "Edit jewellery" };
  if (pathname.startsWith("/admin/products")) return { root, current: "Jewellery" };
  if (pathname.startsWith("/admin/materials")) return { root, current: "Jewellery / Materials" };
  if (pathname.startsWith("/admin/categories")) return { root, current: "Jewellery / Categories" };
  if (pathname.startsWith("/admin/collections")) return { root, current: "Jewellery / Collections" };
  if (pathname.startsWith("/admin/imports/bulk")) return { root, current: "Jewellery / Bulk upload" };
  if (pathname.startsWith("/admin/media")) return { root, current: "Media library" };
  if (pathname.startsWith("/admin/homepage")) return { root, current: "Website content / Homepage" };
  if (pathname.startsWith("/admin/pages")) return { root, current: "Website content / Pages" };
  if (pathname.startsWith("/admin/navigation")) return { root, current: "Website content / Menu" };
  if (pathname.startsWith("/admin/reviews")) return { root, current: "Website content / Reviews" };
  if (pathname.startsWith("/admin/translations"))
    return { root, current: "Website content / Translations" };
  if (pathname.startsWith("/admin/metal-rates")) return { root, current: "Metal rates" };
  if (pathname.startsWith("/admin/settings")) return { root, current: "Business settings" };
  if (pathname.startsWith("/admin/seo")) return { root, current: "Advanced / SEO & links" };
  if (pathname.startsWith("/admin/analytics")) return { root, current: "Advanced / Traffic" };
  if (pathname.startsWith("/admin/security")) return { root, current: "Advanced / Security" };
  if (pathname.startsWith("/admin/logs")) return { root, current: "Advanced / Activity" };
  if (pathname.startsWith("/admin/backups")) return { root, current: "Advanced / Backups" };
  if (pathname.startsWith("/admin/imports/external"))
    return { root, current: "Advanced / External import" };
  if (pathname.startsWith("/admin/help")) return { root, current: "Help & support" };
  return { root, current: "Overview" };
}

/**
 * Approved Overview welcome banner visual path.
 * Replace this single constant with a Cloudinary URL or approved showroom photo later.
 */
export const OVERVIEW_BANNER_IMAGE = "/images/brand/logo-emblem.webp";
