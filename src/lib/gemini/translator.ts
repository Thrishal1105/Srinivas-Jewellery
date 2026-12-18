import "server-only";
import { GoogleGenAI, Type } from "@google/genai";
import { z } from "zod";

export const adminGeminiTranslateRequestSchema = z.object({
  titleEn: z.string().trim().min(2).max(200),
  descriptionEn: z.string().trim().max(2500).optional().nullable(),
  seoTitleEn: z.string().trim().max(140).optional().nullable(),
  seoDescriptionEn: z.string().trim().max(320).optional().nullable(),
  context: z.enum(["product", "category", "collection", "material", "page"]).default("product"),
});

const geminiResponseSchema = z.object({
  titleTe: z.string().trim().min(1).max(220),
  descriptionTe: z.string().trim().max(3000).optional().nullable(),
  seoTitleTe: z.string().trim().max(160).optional().nullable(),
  seoDescriptionTe: z.string().trim().max(350).optional().nullable(),
});

export class GeminiUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiUnavailableError";
  }
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export async function generateTeluguDraft(
  input: z.infer<typeof adminGeminiTranslateRequestSchema>,
) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiUnavailableError(
      "GEMINI_API_KEY is not configured. Enter Telugu translations manually or set GEMINI_API_KEY on the server.",
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = [
    "Translate the following Indian jewellery catalogue copy from English into natural, respectful Telugu.",
    "Rules:",
    "- Brand English 'Srinivas Jewellery & Works' becomes 'శ్రీనివాస జ్యూవెల్లరి & వర్క్స్'.",
    "- Preserve technical units and purity markers (e.g., 22K, 916, 925, 950, 18K, SKU codes) accurately.",
    "- Never invent prices, weights, hallmarks, or marketing claims not present in the English source.",
    "- Return valid JSON only matching the requested schema.",
    "",
    JSON.stringify({
      context: input.context,
      titleEn: input.titleEn,
      descriptionEn: input.descriptionEn ?? "",
      seoTitleEn: input.seoTitleEn ?? "",
      seoDescriptionEn: input.seoDescriptionEn ?? "",
    }),
  ].join("\n");

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      temperature: 0.2,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          titleTe: { type: Type.STRING },
          descriptionTe: { type: Type.STRING, nullable: true },
          seoTitleTe: { type: Type.STRING, nullable: true },
          seoDescriptionTe: { type: Type.STRING, nullable: true },
        },
        required: ["titleTe"],
      },
    },
  });

  const rawText = response.text;
  if (!rawText) {
    throw new GeminiUnavailableError("Gemini returned an empty response.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new GeminiUnavailableError("Gemini returned malformed JSON.");
  }

  const validated = geminiResponseSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new GeminiUnavailableError("Gemini draft failed structured schema validation.");
  }

  return {
    titleTe: validated.data.titleTe,
    descriptionTe: validated.data.descriptionTe || null,
    seoTitleTe: validated.data.seoTitleTe || null,
    seoDescriptionTe: validated.data.seoDescriptionTe || null,
    isAiDraft: true as const,
    isApproved: false as const,
  };
}
