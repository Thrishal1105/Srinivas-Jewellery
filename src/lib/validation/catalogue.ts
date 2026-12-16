import { NextResponse } from "next/server";
import { z } from "zod";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const FORBIDDEN_PRICE_KEYS = new Set([
  "price",
  "minprice",
  "maxprice",
  "pricemin",
  "pricemax",
  "price_min",
  "price_max",
]);

export function hasForbiddenPriceParam(searchParams: URLSearchParams): boolean {
  for (const [key, val] of searchParams.entries()) {
    if (FORBIDDEN_PRICE_KEYS.has(key.toLowerCase())) {
      return true;
    }
    if (key.toLowerCase() === "sort" && val.toLowerCase().includes("price")) {
      return true;
    }
  }
  return false;
}

export function apiErrorJson(
  status: number,
  code: string,
  message: string,
  details?: Record<string, unknown>,
) {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    { status },
  );
}

const optionalNonNegativeNum = z.preprocess(
  (v) => (v === undefined || v === null || v === "" ? undefined : Number(v)),
  z.number().finite().positive().optional(),
);

export const publicProductsQuerySchema = z.object({
  locale: z.enum(["en", "te"]).default("en"),
  ids: z
    .string()
    .trim()
    .optional()
    .transform((raw) => {
      if (!raw) return undefined;
      return [
        ...new Set(
          raw
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean),
        ),
      ];
    })
    .superRefine((ids, ctx) => {
      if (!ids) return;
      if (ids.length > 50) {
        ctx.addIssue({
          code: "custom",
          message: "A maximum of 50 unique product IDs may be requested per batch.",
        });
      }
      for (const id of ids) {
        if (!UUID_REGEX.test(id)) {
          ctx.addIssue({
            code: "custom",
            message: `Invalid product UUID: ${id}`,
          });
          break;
        }
      }
    }),
  material: z.string().trim().min(1).max(60).optional(),
  category: z.string().trim().min(1).max(60).optional(),
  collection: z.string().trim().min(1).max(60).optional(),
  purity: z.string().trim().min(1).max(30).optional(),
  weightMin: optionalNonNegativeNum,
  weightMax: optionalNonNegativeNum,
  occasion: z
    .enum(["bridal", "festive", "daily_wear", "traditional", "modern", "gifting"])
    .optional(),
  availability: z
    .enum(["in_stock", "out_of_stock", "made_to_order"])
    .optional(),
  sort: z.enum(["newest", "featured", "name_asc"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(24),
});

export const publicSearchQuerySchema = publicProductsQuerySchema.extend({
  q: z
    .string()
    .trim()
    .min(1, "Search term must be at least 1 character.")
    .max(100, "Search term must not exceed 100 characters."),
});

export type PublicProductsQueryInput = z.infer<typeof publicProductsQuerySchema>;
export type PublicSearchQueryInput = z.infer<typeof publicSearchQuerySchema>;
