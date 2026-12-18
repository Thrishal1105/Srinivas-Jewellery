import "server-only";
import Papa from "papaparse";
import { readSheet } from "read-excel-file/node";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { writeAuditLog } from "@/server/services/admin-service";
import {
  extractAuthorizedProductsFromHtml,
  safeFetchAllowlistedResource,
} from "./ssrf-guard";

export const MAX_IMPORT_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_IMPORT_ROWS = 500;

const FORBIDDEN_PRICE_KEYS = new Set([
  "price",
  "mrp",
  "cost",
  "rate",
  "amount",
  "selling_price",
  "offer_price",
  "unit_price",
]);

const importRowSchema = z.object({
  sku: z.string().trim().min(2).max(40),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens."),
  material_slug: z.string().trim().min(1).max(60),
  category_slug: z.string().trim().min(1).max(60),
  occasion: z
    .enum(["bridal", "festive", "daily_wear", "traditional", "modern", "gifting"])
    .optional()
    .nullable(),
  purity_code: z.string().trim().max(30).optional().nullable(),
  weight_grams: z.number().finite().positive().optional().nullable(),
  availability_status: z
    .enum(["in_stock", "out_of_stock", "made_to_order"])
    .default("in_stock"),
  title_en: z.string().trim().min(2).max(160),
  description_en: z.string().trim().max(2000).optional().nullable(),
  title_te: z.string().trim().max(180).optional().nullable(),
  description_te: z.string().trim().max(2500).optional().nullable(),
  source_reference: z.string().trim().max(300).optional().nullable(),
});

export type RawImportRecord = Record<string, unknown>;

export interface ImportRowReportEntry {
  row: number;
  sku?: string;
  message: string;
}

function normalizeHeaderKey(header: string): string {
  return header.trim().toLowerCase().replace(/\s+/g, "_");
}

function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeRowKeys(row: Record<string, unknown>): RawImportRecord {
  const out: RawImportRecord = {};
  for (const [k, v] of Object.entries(row)) {
    out[normalizeHeaderKey(k)] = v;
  }
  return out;
}

export function parseCsvImportRows(csvText: string): RawImportRecord[] {
  const parsed = Papa.parse<Record<string, unknown>>(csvText, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => normalizeHeaderKey(header),
  });
  return parsed.data.map((row) => normalizeRowKeys(row));
}

export async function parseXlsxImportRows(buffer: Buffer): Promise<RawImportRecord[]> {
  if (buffer.byteLength > MAX_IMPORT_FILE_BYTES) {
    throw new Error("FILE_SIZE_INVALID: XLSX workbook exceeds 5 MB limit.");
  }
  const sheetRows = await readSheet(buffer);
  if (sheetRows.length === 0) return [];
  if (sheetRows.length > MAX_IMPORT_ROWS + 1) {
    throw new Error(`ROW_LIMIT_EXCEEDED: Maximum ${MAX_IMPORT_ROWS} rows per workbook.`);
  }
  const headerCells = sheetRows[0] ?? [];
  const headers = headerCells.map((cell) => normalizeHeaderKey(String(cell ?? "")));
  const records: RawImportRecord[] = [];
  for (let i = 1; i < sheetRows.length; i++) {
    const row = sheetRows[i] ?? [];
    const obj: RawImportRecord = {};
    let hasValue = false;
    for (let c = 0; c < headers.length; c++) {
      const key = headers[c];
      if (!key) continue;
      const cellVal = row[c];
      if (cellVal !== null && cellVal !== undefined && String(cellVal).trim() !== "") {
        hasValue = true;
      }
      obj[key] = cellVal ?? "";
    }
    if (hasValue) {
      records.push(obj);
    }
  }
  return records;
}

export function validateNormalizedImportRow(
  rawRow: RawImportRecord,
  fallbackSourceRef?: string,
):
  | { ok: true; data: z.infer<typeof importRowSchema> }
  | { ok: false; message: string; sku?: string } {
  for (const key of Object.keys(rawRow)) {
    if (FORBIDDEN_PRICE_KEYS.has(key)) {
      const val = rawRow[key];
      if (val !== null && val !== undefined && String(val).trim() !== "") {
        return {
          ok: false,
          sku: String(rawRow.sku ?? "").trim() || undefined,
          message: `Price values ("${key}") are forbidden on Srinivas Jewellery & Works.`,
        };
      }
    }
  }

  const rawSku = String(rawRow.sku ?? "").trim();
  const rawTitle = String(rawRow.title_en ?? "").trim();
  const rawSlug =
    String(rawRow.slug ?? "").trim() ||
    (rawTitle ? slugifyText(rawTitle) : rawSku ? slugifyText(rawSku) : "");
  const rawWeight = String(rawRow.weight_grams ?? "").trim();
  const parsedWeight = rawWeight ? Number(rawWeight) : null;
  if (rawWeight && (!Number.isFinite(parsedWeight) || (parsedWeight ?? 0) <= 0)) {
    return {
      ok: false,
      sku: rawSku || undefined,
      message: `Invalid weight_grams value "${rawWeight}". Must be a positive number.`,
    };
  }

  const occasionVal = String(rawRow.occasion ?? "").trim().toLowerCase() || null;
  const availVal =
    String(rawRow.availability_status ?? "").trim().toLowerCase() || "in_stock";

  const candidate = {
    sku: rawSku,
    slug: rawSlug,
    material_slug: String(rawRow.material_slug ?? "").trim().toLowerCase(),
    category_slug: String(rawRow.category_slug ?? "").trim().toLowerCase(),
    occasion: occasionVal,
    purity_code: String(rawRow.purity_code ?? "").trim() || null,
    weight_grams: parsedWeight,
    availability_status: availVal,
    title_en: rawTitle,
    description_en: String(rawRow.description_en ?? "").trim() || null,
    title_te: String(rawRow.title_te ?? "").trim() || null,
    description_te: String(rawRow.description_te ?? "").trim() || null,
    source_reference:
      String(rawRow.source_reference ?? "").trim() || fallbackSourceRef || null,
  };

  const parsed = importRowSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      ok: false,
      sku: rawSku || undefined,
      message: parsed.error.issues[0]?.message ?? "Invalid product row format.",
    };
  }

  return { ok: true, data: parsed.data };
}

export async function runBulkImportJob(params: {
  actorId: string;
  sourceType: "csv_excel" | "authorized_external";
  sourceIdentifier: string;
  rows: RawImportRecord[];
  permissionVerified: boolean;
}) {
  if (params.rows.length === 0) {
    throw new Error("EMPTY_IMPORT: No data rows found in import input.");
  }
  if (params.rows.length > MAX_IMPORT_ROWS) {
    throw new Error(`ROW_LIMIT_EXCEEDED: Maximum ${MAX_IMPORT_ROWS} rows per import batch.`);
  }
  if (params.sourceType === "authorized_external" && !params.permissionVerified) {
    throw new Error(
      "PERMISSION_REQUIRED: Authorized external imports require explicit permission confirmation.",
    );
  }

  const admin = createSupabaseAdminClient();

  const { data: jobRow, error: jobCreateErr } = await admin
    .from("import_jobs")
    .insert({
      source_type: params.sourceType,
      source_identifier: params.sourceIdentifier,
      status: "processing",
      total_rows: params.rows.length,
      initiated_by: params.actorId,
      report_json: {
        permissionVerified: params.permissionVerified,
        errors: [],
        skipped: [],
        importedProductIds: [],
      },
    })
    .select("id")
    .single();

  if (jobCreateErr || !jobRow) {
    throw jobCreateErr ?? new Error("Unable to create import job record.");
  }

  const jobId = String(jobRow.id);

  const [materialsRes, categoriesRes, existingProdsRes] = await Promise.all([
    admin.from("materials").select("id, slug"),
    admin.from("categories").select("id, slug"),
    admin.from("products").select("sku, slug"),
  ]);

  const materialMap = new Map(
    (materialsRes.data ?? []).map((m) => [String(m.slug).toLowerCase(), String(m.id)]),
  );
  const categoryMap = new Map(
    (categoriesRes.data ?? []).map((c) => [String(c.slug).toLowerCase(), String(c.id)]),
  );
  const seenSkus = new Set(
    (existingProdsRes.data ?? []).map((p) => String(p.sku).trim().toUpperCase()),
  );
  const seenSlugs = new Set(
    (existingProdsRes.data ?? []).map((p) => String(p.slug).trim().toLowerCase()),
  );

  let importedDrafts = 0;
  let skippedDuplicates = 0;
  let failedRows = 0;
  const errors: ImportRowReportEntry[] = [];
  const skipped: ImportRowReportEntry[] = [];
  const importedProductIds: string[] = [];

  for (let idx = 0; idx < params.rows.length; idx++) {
    const rowNumber = idx + 2; // Header is row 1
    const validated = validateNormalizedImportRow(
      params.rows[idx]!,
      params.sourceIdentifier,
    );
    if (!validated.ok) {
      failedRows += 1;
      errors.push({
        row: rowNumber,
        sku: validated.sku,
        message: validated.message,
      });
      continue;
    }

    const row = validated.data;
    const skuKey = row.sku.toUpperCase();
    const slugKey = row.slug.toLowerCase();

    if (seenSkus.has(skuKey) || seenSlugs.has(slugKey)) {
      skippedDuplicates += 1;
      skipped.push({
        row: rowNumber,
        sku: row.sku,
        message: seenSkus.has(skuKey)
          ? `Duplicate SKU "${row.sku}" already exists.`
          : `Duplicate slug "${row.slug}" already exists.`,
      });
      continue;
    }

    const materialId = materialMap.get(row.material_slug);
    if (!materialId) {
      failedRows += 1;
      errors.push({
        row: rowNumber,
        sku: row.sku,
        message: `Unknown material_slug "${row.material_slug}".`,
      });
      continue;
    }

    const categoryId = categoryMap.get(row.category_slug);
    if (!categoryId) {
      failedRows += 1;
      errors.push({
        row: rowNumber,
        sku: row.sku,
        message: `Unknown category_slug "${row.category_slug}".`,
      });
      continue;
    }

    try {
      const { data: savedData, error: saveErr } = await admin.rpc("fn_admin_save_product", {
        p_actor_id: params.actorId,
        p_product_id: null,
        p_payload: {
          sku: row.sku,
          slug: row.slug,
          materialId,
          categoryId,
          occasion: row.occasion ?? null,
          purityCode: row.purity_code ?? null,
          weightGrams: row.weight_grams ?? null,
          availabilityStatus: row.availability_status,
          isFeatured: false,
          isBestseller: false,
          // Mandatory draft-only staging for imported products
          status: "draft",
          sourceReference: row.source_reference ?? params.sourceIdentifier,
          importJobId: jobId,
          translations: {
            en: {
              title: row.title_en,
              description: row.description_en ?? null,
            },
            ...(row.title_te
              ? {
                  te: {
                    title: row.title_te,
                    description: row.description_te ?? null,
                    isAiDraft: false,
                    // Imported Telugu text still requires explicit owner approval
                    isApproved: false,
                  },
                }
              : {}),
          },
          collectionIds: [],
          media: [],
          attributes: [],
        },
      });

      if (saveErr) {
        failedRows += 1;
        errors.push({
          row: rowNumber,
          sku: row.sku,
          message: saveErr.message,
        });
        continue;
      }

      const saved = Array.isArray(savedData) ? savedData[0] : savedData;
      if (saved?.id) {
        importedProductIds.push(String(saved.id));
      }
      seenSkus.add(skuKey);
      seenSlugs.add(slugKey);
      importedDrafts += 1;
    } catch (err) {
      failedRows += 1;
      errors.push({
        row: rowNumber,
        sku: row.sku,
        message: err instanceof Error ? err.message : "Database insertion error.",
      });
    }
  }

  const finalStatus =
    failedRows > 0 && importedDrafts === 0
      ? "failed"
      : failedRows > 0 || skippedDuplicates > 0
        ? "completed_with_errors"
        : "completed";

  await admin
    .from("import_jobs")
    .update({
      status: finalStatus,
      imported_drafts: importedDrafts,
      skipped_duplicates: skippedDuplicates,
      failed_rows: failedRows,
      completed_at: new Date().toISOString(),
      report_json: {
        permissionVerified: params.permissionVerified,
        errors,
        skipped,
        importedProductIds,
      },
    })
    .eq("id", jobId);

  await writeAuditLog({
    actorId: params.actorId,
    action: "import.run",
    entityType: "import_jobs",
    entityId: jobId,
    metadata: {
      sourceType: params.sourceType,
      totalRows: params.rows.length,
      importedDrafts,
      skippedDuplicates,
      failedRows,
    },
  });

  return {
    jobId,
    status: finalStatus,
    totalRows: params.rows.length,
    importedDrafts,
    skippedDuplicates,
    failedRows,
    errors,
    skipped,
    importedProductIds,
  };
}

export async function runAuthorizedExternalUrlImport(params: {
  actorId: string;
  sourceUrl: string;
  permissionVerified: boolean;
  defaultMaterialSlug?: string;
  defaultCategorySlug?: string;
}) {
  if (!params.permissionVerified) {
    throw new Error(
      "PERMISSION_REQUIRED: Confirm written authorization before fetching an external partner catalog.",
    );
  }

  const fetched = await safeFetchAllowlistedResource(params.sourceUrl);
  let rawRows: RawImportRecord[] = [];

  if (fetched.contentType.includes("json")) {
    const parsedJson = JSON.parse(fetched.bodyText) as unknown;
    const list = Array.isArray(parsedJson) ? parsedJson : [parsedJson];
    rawRows = list
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
      .map((item) => ({
        ...normalizeRowKeys(item),
        source_reference: fetched.finalUrl,
      }));
  } else if (fetched.contentType.includes("csv") || fetched.finalUrl.toLowerCase().endsWith(".csv")) {
    rawRows = parseCsvImportRows(fetched.bodyText).map((row) => ({
      ...row,
      source_reference: fetched.finalUrl,
    }));
  } else {
    const extracted = extractAuthorizedProductsFromHtml(fetched.bodyText, fetched.finalUrl);
    rawRows = extracted.map((candidate, index) => ({
      sku: candidate.sku ?? `EXT-${Date.now().toString().slice(-6)}-${index + 1}`,
      slug: candidate.slug ?? "",
      material_slug: candidate.material_slug ?? params.defaultMaterialSlug ?? "gold",
      category_slug: candidate.category_slug ?? params.defaultCategorySlug ?? "necklaces",
      purity_code: candidate.purity_code ?? "",
      title_en: candidate.title_en ?? "",
      description_en: candidate.description_en ?? "",
      source_reference: candidate.source_reference,
    }));
  }

  if (rawRows.length === 0) {
    throw new Error("NO_PRODUCTS_FOUND: Authorized URL contained no extractable product records.");
  }

  return runBulkImportJob({
    actorId: params.actorId,
    sourceType: "authorized_external",
    sourceIdentifier: fetched.finalUrl,
    rows: rawRows,
    permissionVerified: params.permissionVerified,
  });
}
