import { z } from "zod";

const productMediaInputSchema = z.object({
  mediaId: z.string().uuid(),
  mediaRole: z.enum(["image", "video"]),
  isPrimary: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
  altTextOverrideEn: z.string().trim().max(250).optional().nullable(),
  altTextOverrideTe: z.string().trim().max(250).optional().nullable(),
});

const productAttributeInputSchema = z.object({
  attributeKey: z.string().trim().min(1).max(60),
  valueText: z.string().trim().max(250).optional().nullable(),
  valueNumeric: z.number().finite().positive().optional().nullable(),
  valueBoolean: z.boolean().optional().nullable(),
  unit: z.string().trim().max(20).optional().nullable(),
});

export const adminCreateProductSchema = z
  .object({
    sku: z.string().trim().min(2).max(40),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(120)
      .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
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
    translations: z.object({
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
          isApproved: z.boolean().default(true),
        })
        .optional(),
    }),
    collectionIds: z.array(z.string().uuid()).max(10).default([]),
    media: z.array(productMediaInputSchema).min(1).max(6).default([]),
    attributes: z.array(productAttributeInputSchema).max(20).default([]),
  })
  .superRefine((data, ctx) => {
    const images = data.media.filter((m) => m.mediaRole === "image");
    const videos = data.media.filter((m) => m.mediaRole === "video");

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
  });

export const adminUpdateProductSchema = z.object({
  sku: z.string().trim().min(2).max(40).optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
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
      en: z
        .object({
          title: z.string().trim().min(2).max(160),
          description: z.string().trim().max(2000).optional().nullable(),
          seoTitle: z.string().trim().max(120).optional().nullable(),
          seoDescription: z.string().trim().max(300).optional().nullable(),
        })
        .optional(),
      te: z
        .object({
          title: z.string().trim().min(1).max(180),
          description: z.string().trim().max(2500).optional().nullable(),
          seoTitle: z.string().trim().max(140).optional().nullable(),
          seoDescription: z.string().trim().max(320).optional().nullable(),
          isApproved: z.boolean().optional(),
        })
        .optional(),
    })
    .optional(),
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
      }),
    )
    .min(1)
    .max(20),
});

export const adminSettingsPatchSchema = z.object({
  businessNameEn: z.string().trim().min(2).max(120).optional(),
  businessNameTe: z.string().trim().max(140).optional().nullable(),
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
  googleMapsEmbedUrl: z.string().trim().url().optional().nullable(),
  googleMapsLink: z.string().trim().url().optional().nullable(),
  googleBusinessProfileUrl: z.string().trim().url().optional().nullable(),
  floatingWhatsappEnabled: z.boolean().optional(),
  metalRateBarEnabled: z.boolean().optional(),
});
