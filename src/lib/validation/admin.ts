import { z } from "zod";
import {
  extractIframeSrcAttribute,
  isSafeHttpsUrl,
  sanitizeGoogleMapsEmbedUrl,
} from "@/lib/validation/maps";

export const productMediaInputSchema = z.object({
  mediaId: z.string().uuid(),
  mediaRole: z.enum(["image", "video"]),
  isPrimary: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
  altTextOverrideEn: z.string().trim().max(250).optional().nullable(),
  altTextOverrideTe: z.string().trim().max(250).optional().nullable(),
});

export const productAttributeInputSchema = z.object({
  attributeKey: z.string().trim().min(1).max(60),
  valueText: z.string().trim().max(250).optional().nullable(),
  valueNumeric: z.number().finite().positive().optional().nullable(),
  valueBoolean: z.boolean().optional().nullable(),
  unit: z.string().trim().max(20).optional().nullable(),
});

function validateProductMediaArray(
  media: z.infer<typeof productMediaInputSchema>[],
  ctx: z.RefinementCtx,
) {
  const images = media.filter((m) => m.mediaRole === "image");
  const videos = media.filter((m) => m.mediaRole === "video");

  if (images.length < 1 || images.length > 5) {
    ctx.addIssue({
      code: "custom",
      path: ["media"],
      message: "Products require between 1 and 5 images.",
    });
  }
  if (videos.length > 1) {
    ctx.addIssue({
      code: "custom",
      path: ["media"],
      message: "At most 1 optional product video is allowed.",
    });
  }
  if (videos.some((v) => v.isPrimary)) {
    ctx.addIssue({
      code: "custom",
      path: ["media"],
      message: "A video cannot be marked as the primary image.",
    });
  }
  if (images.filter((i) => i.isPrimary).length > 1) {
    ctx.addIssue({
      code: "custom",
      path: ["media"],
      message: "Only one primary image can be selected.",
    });
  }
}

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only.");

const productTranslationsSchema = z.object({
  en: z.object({
    title: z.string().trim().min(2).max(160),
    description: z.string().trim().max(2000).optional().nullable(),
    seoTitle: z.string().trim().max(120).optional().nullable(),
    seoDescription: z.string().trim().max(300).optional().nullable(),
  }),
  te: z
    .object({
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().max(2500).optional().nullable(),
      seoTitle: z.string().trim().max(140).optional().nullable(),
      seoDescription: z.string().trim().max(320).optional().nullable(),
      isAiDraft: z.boolean().optional().default(false),
      isApproved: z.boolean().default(true),
    })
    .optional(),
});

export const adminCreateProductSchema = z
  .object({
    sku: z.string().trim().min(2).max(40),
    slug: slugSchema,
    materialId: z.string().uuid(),
    categoryId: z.string().uuid(),
    occasion: z
      .enum(["bridal", "festive", "daily_wear", "traditional", "modern", "gifting"])
      .optional()
      .nullable(),
    purityCode: z.string().trim().max(30).optional().nullable(),
    weightGrams: z.number().finite().positive().optional().nullable(),
    availabilityStatus: z
      .enum(["in_stock", "out_of_stock", "made_to_order"])
      .default("in_stock"),
    isFeatured: z.boolean().default(false),
    isBestseller: z.boolean().default(false),
    status: z.enum(["draft", "published"]).default("draft"),
    translations: productTranslationsSchema,
    collectionIds: z.array(z.string().uuid()).max(10).default([]),
    media: z.array(productMediaInputSchema).min(1).max(6).default([]),
    attributes: z.array(productAttributeInputSchema).max(20).default([]),
  })
  .superRefine((data, ctx) => validateProductMediaArray(data.media, ctx));

export const adminUpdateProductSchema = z
  .object({
    sku: z.string().trim().min(2).max(40).optional(),
    slug: slugSchema.optional(),
    materialId: z.string().uuid().optional(),
    categoryId: z.string().uuid().optional(),
    occasion: z
      .enum(["bridal", "festive", "daily_wear", "traditional", "modern", "gifting"])
      .optional()
      .nullable(),
    purityCode: z.string().trim().max(30).optional().nullable(),
    weightGrams: z.number().finite().positive().optional().nullable(),
    availabilityStatus: z
      .enum(["in_stock", "out_of_stock", "made_to_order"])
      .optional(),
    isFeatured: z.boolean().optional(),
    isBestseller: z.boolean().optional(),
    status: z.enum(["draft", "published"]).optional(),
    isArchived: z.boolean().optional(),
    translations: z
      .object({
        en: productTranslationsSchema.shape.en.optional(),
        te: productTranslationsSchema.shape.te,
      })
      .optional(),
    collectionIds: z.array(z.string().uuid()).max(10).optional(),
    media: z.array(productMediaInputSchema).min(1).max(6).optional(),
    attributes: z.array(productAttributeInputSchema).max(20).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.media !== undefined) {
      validateProductMediaArray(data.media, ctx);
    }
  });

export const adminBulkProductsSchema = z
  .object({
    productIds: z.array(z.string().uuid()).min(1).max(100),
    action: z.enum(["publish", "draft", "archive", "restore", "assign_collection"]),
    collectionId: z.string().uuid().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.action === "assign_collection" && !data.collectionId) {
      ctx.addIssue({
        code: "custom",
        path: ["collectionId"],
        message: "Select a collection for bulk assignment.",
      });
    }
  });

export const adminMetalRateCreateSchema = z.object({
  metalType: z.enum(["gold_22k", "gold_24k", "silver"]),
  rateInr: z.number().finite().positive("Metal rate must be greater than 0."),
  unit: z.literal("per_gram").default("per_gram"),
  notes: z.string().trim().max(300).optional().nullable(),
});

export const adminHomepagePatchSchema = z.object({
  sections: z
    .array(
      z.object({
        sectionKey: z.string().trim().min(1).max(60),
        displayOrder: z.number().int().min(0).max(50),
        isEnabled: z.boolean(),
        titleEn: z.string().trim().max(200).optional().nullable(),
        titleTe: z.string().trim().max(240).optional().nullable(),
        subtitleEn: z.string().trim().max(500).optional().nullable(),
        subtitleTe: z.string().trim().max(600).optional().nullable(),
        mediaId: z.string().uuid().optional().nullable(),
        contentJson: z.record(z.string(), z.unknown()).optional(),
      }),
    )
    .min(1)
    .max(20),
});

export const adminSettingsPatchSchema = z.object({
  businessNameEn: z.string().trim().min(2).max(120).optional(),
  businessNameTe: z.string().trim().max(140).optional().nullable(),
  logoMediaId: z.string().uuid().optional().nullable(),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{10,15}$/, "WhatsApp number must contain 10 to 15 digits.")
    .optional(),
  phoneDisplay: z.string().trim().max(30).optional().nullable(),
  email: z.string().trim().email().optional().nullable(),
  addressEn: z.string().trim().max(300).optional().nullable(),
  addressTe: z.string().trim().max(350).optional().nullable(),
  businessHoursEn: z.string().trim().max(150).optional().nullable(),
  businessHoursTe: z.string().trim().max(180).optional().nullable(),
  googleMapsEmbedUrl: z
    .preprocess((val) => {
      if (val === undefined || val === null) return val;
      if (typeof val !== "string") return val;
      const trimmed = val.trim();
      if (!trimmed) return null;
      return extractIframeSrcAttribute(trimmed) ?? trimmed;
    }, z
      .string()
      .max(1000)
      .refine((s) => sanitizeGoogleMapsEmbedUrl(s) !== null, {
        message:
          "Google Maps Embed URL must be a valid https://www.google.com/maps/embed URL (or paste the full <iframe> embed snippet).",
      })
      .nullable())
    .optional(),
  googleMapsLink: z
    .string()
    .trim()
    .url()
    .refine((u) => isSafeHttpsUrl(u), {
      message: "Google Maps Link must be a valid https:// URL.",
    })
    .optional()
    .nullable(),
  googleBusinessProfileUrl: z
    .string()
    .trim()
    .url()
    .refine((u) => isSafeHttpsUrl(u), {
      message: "Google Business Review Link must be a valid https:// URL.",
    })
    .optional()
    .nullable(),
  socialLinksJson: z.record(z.string(), z.string()).optional(),
  floatingWhatsappEnabled: z.boolean().optional(),
  metalRateBarEnabled: z.boolean().optional(),
});

export const adminMaterialSaveSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  nameEn: z.string().trim().min(2).max(80),
  nameTe: z.string().trim().max(100).optional().nullable(),
  descriptionEn: z.string().trim().max(1000).optional().nullable(),
  descriptionTe: z.string().trim().max(1200).optional().nullable(),
  coverMediaId: z.string().uuid().optional().nullable(),
  displayOrder: z.number().int().min(0).max(500).default(0),
  isActive: z.boolean().default(true),
});

export const adminCategorySaveSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  nameEn: z.string().trim().min(2).max(80),
  nameTe: z.string().trim().max(100).optional().nullable(),
  descriptionEn: z.string().trim().max(1000).optional().nullable(),
  descriptionTe: z.string().trim().max(1200).optional().nullable(),
  imageMediaId: z.string().uuid().optional().nullable(),
  seoTitleEn: z.string().trim().max(120).optional().nullable(),
  seoTitleTe: z.string().trim().max(140).optional().nullable(),
  seoDescEn: z.string().trim().max(300).optional().nullable(),
  seoDescTe: z.string().trim().max(320).optional().nullable(),
  displayOrder: z.number().int().min(0).max(500).default(0),
  isActive: z.boolean().default(true),
  attributeBindings: z
    .array(
      z.object({
        attributeId: z.string().uuid(),
        isRequired: z.boolean().default(false),
        displayOrder: z.number().int().min(0).max(100).default(0),
      }),
    )
    .max(30)
    .optional(),
});

export const adminAttributeDefCreateSchema = z.object({
  key: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9_]+$/, "Attribute key must contain lowercase letters, numbers, and underscores only."),
  labelEn: z.string().trim().min(2).max(80),
  labelTe: z.string().trim().max(100).optional().nullable(),
  dataType: z.enum(["text", "number", "enum", "boolean"]).default("text"),
  unit: z.string().trim().max(20).optional().nullable(),
  allowedValues: z.array(z.string().trim().min(1).max(60)).max(50).optional().nullable(),
  isFilterable: z.boolean().default(false),
  displayOrder: z.number().int().min(0).max(200).default(0),
});

export const adminCollectionSaveSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  nameEn: z.string().trim().min(2).max(100),
  nameTe: z.string().trim().max(120).optional().nullable(),
  descriptionEn: z.string().trim().max(1000).optional().nullable(),
  descriptionTe: z.string().trim().max(1200).optional().nullable(),
  bannerMediaId: z.string().uuid().optional().nullable(),
  promoVideoMediaId: z.string().uuid().optional().nullable(),
  isFeatured: z.boolean().default(false),
  displayOrder: z.number().int().min(0).max(500).default(0),
  status: z.enum(["draft", "published"]).default("draft"),
});

export const adminMediaCreateSchema = z
  .object({
    cloudinaryPublicId: z.string().trim().min(2).max(240),
    secureUrl: z
      .string()
      .trim()
      .url()
      .refine(
        (url) => url.startsWith("https://res.cloudinary.com/"),
        "Media URL must be an HTTPS Cloudinary URL.",
      ),
    resourceType: z.enum(["image", "video"]),
    fileFormat: z.enum(["jpg", "jpeg", "png", "webp", "avif", "mp4", "webm", "mov"]),
    width: z.number().int().positive().max(10000),
    height: z.number().int().positive().max(10000),
    fileSizeBytes: z.number().int().positive().max(52_428_800),
    altTextEn: z.string().trim().max(250).optional().nullable(),
    altTextTe: z.string().trim().max(280).optional().nullable(),
    sourceReference: z.string().trim().max(300).optional().nullable(),
    usagePermission: z.string().trim().min(2).max(120).default("owner_verified"),
    isAiGenerated: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    const imageFormats = new Set(["jpg", "jpeg", "png", "webp", "avif"]);
    const videoFormats = new Set(["mp4", "webm", "mov"]);
    if (data.resourceType === "image") {
      if (!imageFormats.has(data.fileFormat)) {
        ctx.addIssue({
          code: "custom",
          path: ["fileFormat"],
          message: "Image assets only support jpg, jpeg, png, webp, or avif.",
        });
      }
      if (data.fileSizeBytes > 10 * 1024 * 1024) {
        ctx.addIssue({
          code: "custom",
          path: ["fileSizeBytes"],
          message: "Image assets cannot exceed 10 MB.",
        });
      }
    } else {
      if (!videoFormats.has(data.fileFormat)) {
        ctx.addIssue({
          code: "custom",
          path: ["fileFormat"],
          message: "Video assets only support mp4, webm, or mov.",
        });
      }
    }
  });

export const adminMediaUpdateSchema = z.object({
  id: z.string().uuid(),
  altTextEn: z.string().trim().max(250).optional().nullable(),
  altTextTe: z.string().trim().max(280).optional().nullable(),
  sourceReference: z.string().trim().max(300).optional().nullable(),
  usagePermission: z.string().trim().min(2).max(120).optional(),
  isAiGenerated: z.boolean().optional(),
});

export const adminPageSaveSchema = z.object({
  pageId: z.string().uuid(),
  status: z.enum(["draft", "published"]),
  locale: z.enum(["en", "te"]),
  title: z.string().trim().min(2).max(160),
  contentJson: z.record(z.string(), z.unknown()),
  seoTitle: z.string().trim().max(140).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  isApproved: z.boolean().default(true),
});

export const adminNavigationSaveSchema = z.object({
  id: z.string().uuid().optional(),
  location: z.enum(["header", "mega_menu", "footer"]),
  parentId: z.string().uuid().optional().nullable(),
  labelEn: z.string().trim().min(1).max(80),
  labelTe: z.string().trim().max(100).optional().nullable(),
  href: z
    .string()
    .trim()
    .min(1)
    .max(240)
    .refine(
      (v) => v.startsWith("/") || v.startsWith("https://"),
      "Navigation href must start with / or https://.",
    ),
  categoryId: z.string().uuid().optional().nullable(),
  imageMediaId: z.string().uuid().optional().nullable(),
  displayOrder: z.number().int().min(0).max(200).default(0),
  isEnabled: z.boolean().default(true),
});

export const adminReviewSaveSchema = z
  .object({
    id: z.string().uuid().optional(),
    customerName: z.string().trim().min(2).max(100),
    rating: z.number().int().min(1).max(5),
    reviewTextEn: z.string().trim().min(5).max(1200),
    reviewTextTe: z.string().trim().max(1400).optional().nullable(),
    source: z.string().trim().min(2).max(80),
    permissionVerified: z.boolean().default(false),
    isApproved: z.boolean().default(false),
    reviewedAt: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format.")
      .optional()
      .nullable(),
    displayOrder: z.number().int().min(0).max(500).default(0),
  })
  .superRefine((data, ctx) => {
    if (data.isApproved && !data.permissionVerified) {
      ctx.addIssue({
        code: "custom",
        path: ["permissionVerified"],
        message: "Permission must be verified before approving a customer review.",
      });
    }
  });

export const adminRedirectCreateSchema = z
  .object({
    entityType: z.enum(["product", "category", "collection"]),
    oldSlug: slugSchema,
    newSlug: slugSchema,
  })
  .superRefine((data, ctx) => {
    if (data.oldSlug === data.newSlug) {
      ctx.addIssue({
        code: "custom",
        path: ["newSlug"],
        message: "New slug must differ from old slug.",
      });
    }
  });

export const adminQuickTranslationSchema = z.object({
  entityType: z.enum([
    "product",
    "category",
    "collection",
    "material",
    "page",
    "homepage_section",
    "navigation_item",
  ]),
  entityId: z.string().uuid(),
  titleTe: z.string().trim().min(1).max(200),
  descriptionTe: z.string().trim().max(2500).optional().nullable(),
  seoTitleTe: z.string().trim().max(140).optional().nullable(),
  seoDescriptionTe: z.string().trim().max(320).optional().nullable(),
  isAiDraft: z.boolean().optional().default(false),
  isApproved: z.boolean().default(true),
});
