import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdminMutation } from "@/lib/auth/guard";
import {
  MAX_IMPORT_FILE_BYTES,
  parseCsvImportRows,
  parseXlsxImportRows,
  runAuthorizedExternalUrlImport,
  runBulkImportJob,
} from "@/lib/imports/parser";
import {
  checkDistributedRateLimit,
  getClientIpFromRequest,
} from "@/lib/rate-limit";
import { apiErrorJson } from "@/lib/validation/catalogue";

const externalImportPayloadSchema = z.object({
  sourceUrl: z.string().trim().url("Enter a valid HTTPS URL."),
  permissionVerified: z.literal(true, {
    message: "You must confirm written source permission before importing.",
  }),
  defaultMaterialSlug: z.string().trim().min(1).max(60).optional(),
  defaultCategorySlug: z.string().trim().min(1).max(60).optional(),
});

export async function POST(request: Request) {
  const auth = await guardAdminMutation(request);
  if (!auth.ok) return auth.response;

  const ip = getClientIpFromRequest(request);
  const rl = await checkDistributedRateLimit({
    key: `admin-import:${ip}:${auth.context.userId}`,
    limit: 5,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "Import rate limit exceeded. Wait a minute before starting another import.",
        },
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(rl.retryAfterSeconds),
        },
      },
    );
  }

  try {
    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const fileEntry = formData.get("file");
      if (!(fileEntry instanceof File)) {
        return apiErrorJson(422, "VALIDATION_ERROR", "Attach a .csv or .xlsx file.");
      }

      if (fileEntry.size === 0 || fileEntry.size > MAX_IMPORT_FILE_BYTES) {
        return apiErrorJson(
          422,
          "FILE_SIZE_INVALID",
          "Import file must be non-empty and at most 5 MB.",
        );
      }

      const lowerName = fileEntry.name.toLowerCase();
      const buffer = Buffer.from(await fileEntry.arrayBuffer());
      let rows;
      if (lowerName.endsWith(".csv")) {
        rows = parseCsvImportRows(buffer.toString("utf-8"));
      } else if (lowerName.endsWith(".xlsx")) {
        rows = await parseXlsxImportRows(buffer);
      } else {
        return apiErrorJson(
          422,
          "UNSUPPORTED_FORMAT",
          "Only .csv and .xlsx spreadsheet files are supported.",
        );
      }

      const result = await runBulkImportJob({
        actorId: auth.context.userId,
        sourceType: "csv_excel",
        sourceIdentifier: fileEntry.name,
        rows,
        permissionVerified: true,
      });

      return NextResponse.json(result, {
        status: 201,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const body = await request.json();
    const parsed = externalImportPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return apiErrorJson(422, "VALIDATION_ERROR", "Invalid external import request.", {
        issues: parsed.error.issues,
      });
    }

    const result = await runAuthorizedExternalUrlImport({
      actorId: auth.context.userId,
      sourceUrl: parsed.data.sourceUrl,
      permissionVerified: parsed.data.permissionVerified,
      defaultMaterialSlug: parsed.data.defaultMaterialSlug,
      defaultCategorySlug: parsed.data.defaultCategorySlug,
    });

    return NextResponse.json(result, {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to run import job.";
    const isClientRuleError =
      message.startsWith("EMPTY_IMPORT:") ||
      message.startsWith("ROW_LIMIT_EXCEEDED:") ||
      message.startsWith("PERMISSION_REQUIRED:") ||
      message.startsWith("IMPORTER_ALLOWLIST_EMPTY:") ||
      message.startsWith("INVALID_URL:") ||
      message.startsWith("DISALLOWED_") ||
      message.startsWith("SSRF_") ||
      message.startsWith("DOMAIN_NOT_ALLOWLISTED:") ||
      message.startsWith("NO_PRODUCTS_FOUND:");

    return apiErrorJson(
      isClientRuleError ? 422 : 500,
      isClientRuleError ? "IMPORT_REJECTED" : "INTERNAL_ERROR",
      message,
    );
  }
}
