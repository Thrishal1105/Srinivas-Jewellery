"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, FileSpreadsheet, Globe, ShieldAlert, Upload } from "lucide-react";
import type { AdminImportJobItem } from "@/server/repositories/admin-repository";
import {
  AdminAlertBanner,
  AdminEmptyState,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { Button } from "@/components/ui/button";

function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? "");
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${formulaSafe.replaceAll('"', '""')}"`;
}

export function AdminImportJobsClient({
  mode,
  jobs,
}: {
  mode: "bulk" | "external";
  jobs: AdminImportJobItem[];
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [permissionVerified, setPermissionVerified] = useState(false);
  const [defaultMaterialSlug, setDefaultMaterialSlug] = useState("gold");
  const [defaultCategorySlug, setDefaultCategorySlug] = useState("necklaces");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const downloadTemplate = () => {
    const headers = [
      "sku",
      "slug",
      "material_slug",
      "category_slug",
      "occasion",
      "purity_code",
      "weight_grams",
      "availability_status",
      "title_en",
      "description_en",
      "title_te",
      "description_te",
    ];
    const sample = [
      "SJW-GLD-501",
      "temple-peacock-necklace",
      "gold",
      "necklaces",
      "bridal",
      "22K",
      "42.5",
      "in_stock",
      "Temple Peacock Gold Necklace",
      "Handcrafted 22K (916) temple necklace.",
      "ఆలయ నెమలి బంగారు నెక్లెస్",
      "సంప్రదాయ 22K బంగారు ఆభరణం.",
    ];
    const csv = `${headers.join(",")}\n${sample.map(escapeCsvCell).join(",")}\n`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "srinivas-jewellery-import-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadJobReport = (job: AdminImportJobItem) => {
    const errors = Array.isArray(job.reportJson.errors) ? job.reportJson.errors : [];
    const skipped = Array.isArray(job.reportJson.skipped) ? job.reportJson.skipped : [];
    const combined = [...errors, ...skipped];
    const lines = [
      ["row", "sku", "reason"].map(escapeCsvCell).join(","),
      ...combined.map((err) => {
        const rowObj = (err && typeof err === "object" ? err : {}) as Record<string, unknown>;
        return [rowObj.row ?? "", rowObj.sku ?? "", rowObj.message ?? JSON.stringify(rowObj)]
          .map(escapeCsvCell)
          .join(",");
      }),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `import-report-${job.id.slice(0, 8)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setFeedback({ type: "error", message: "Choose a .csv or .xlsx file first." });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await fetch("/api/admin/import", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        importedDrafts?: number;
        skippedDuplicates?: number;
        failedRows?: number;
        error?: { message?: string };
      };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: json.error?.message ?? "Bulk spreadsheet import failed.",
        });
        return;
      }

      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setFeedback({
        type: "success",
        message: `Staged ${json.importedDrafts ?? 0} Draft product(s), skipped ${json.skippedDuplicates ?? 0} duplicate(s), ${json.failedRows ?? 0} failed row(s). Review drafts under Products before publishing.`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Network error during bulk file import." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleExternalImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceUrl.trim()) {
      setFeedback({ type: "error", message: "Enter an allowlisted HTTPS partner URL." });
      return;
    }
    if (!permissionVerified) {
      setFeedback({
        type: "error",
        message: "Confirm written source permission before executing external import.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceUrl: sourceUrl.trim(),
          permissionVerified: true,
          defaultMaterialSlug,
          defaultCategorySlug,
        }),
      });
      const json = (await res.json()) as {
        importedDrafts?: number;
        skippedDuplicates?: number;
        failedRows?: number;
        error?: { message?: string };
      };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: json.error?.message ?? "Authorized external import rejected.",
        });
        return;
      }

      setSourceUrl("");
      setPermissionVerified(false);
      setFeedback({
        type: "success",
        message: `Staged ${json.importedDrafts ?? 0} Draft product(s) from authorized source (${json.skippedDuplicates ?? 0} skipped, ${json.failedRows ?? 0} errors).`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Network error while fetching authorized external URL." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminAlertBanner
        type="info"
        title={
          mode === "bulk"
            ? "Draft-Only Spreadsheet Importer Active"
            : "SSRF-Hardened Authorized External Importer Active"
        }
        message={
          mode === "bulk"
            ? "Upload .csv or .xlsx sheets (max 5 MB, 500 rows). Duplicate SKUs/slugs are skipped, price columns are rejected, and valid entries stage strictly as Drafts until manual owner review."
            : "External imports strictly enforce HTTPS-only allowlisted domains (AUTHORIZED_IMPORTER_ALLOWLIST), private-IP/DNS SSRF blocking, zero price ingestion, and mandatory Draft staging."
        }
      />

      {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

      {mode === "bulk" ? (
        <form
          onSubmit={handleBulkUpload}
          className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-stone-900">
                Upload CSV / Excel (.xlsx) Catalogue Sheet
              </h2>
              <p className="mt-1 text-xs text-stone-600">
                All imported products stage as Draft (`status = draft`) until owner review. Zero prices allowed.
              </p>
            </div>
            <Button type="button" size="sm" variant="outlineDark" onClick={downloadTemplate}>
              <Download className="h-3.5 w-3.5" />
              <span>Download CSV Template</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-stone-100 pt-4">
            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-stone-300 bg-stone-50 px-4 py-2 text-xs text-stone-700 hover:bg-stone-100">
              <FileSpreadsheet className="h-4 w-4 text-stone-500" />
              <span>{selectedFile ? selectedFile.name : "Choose .csv or .xlsx file"}</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="sr-only"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              />
            </label>
            <Button
              type="submit"
              size="sm"
              disabled={submitting || !selectedFile}
              className="bg-stone-900 text-white hover:bg-stone-800"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{submitting ? "Importing & Staging Drafts..." : "Upload & Stage Drafts"}</span>
            </Button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={handleExternalImport}
          className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div className="text-xs leading-relaxed text-stone-700">
              <p className="font-semibold text-stone-900">SSRF & Copyright Compliance Gate</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                <li>Only HTTPS URLs matching owner-approved `AUTHORIZED_IMPORTER_ALLOWLIST` domains are allowed.</li>
                <li>Loopback (`127.0.0.0/8`, `::1`), RFC1918 private networks, and cloud metadata (`169.254.0.0/16`) are blocked before socket connection.</li>
                <li>Third-party scraping without written authorization is strictly prohibited.</li>
              </ul>
            </div>
          </div>

          <div className="grid gap-3 border-t border-stone-100 pt-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="ext-source-url" className="block text-xs font-medium text-stone-700">
                Authorized Partner HTTPS URL *
              </label>
              <input
                id="ext-source-url"
                type="url"
                required
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://partner.example.com/catalog.json"
                className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="ext-mat-slug" className="block text-xs font-medium text-stone-700">
                Fallback Material Slug
              </label>
              <input
                id="ext-mat-slug"
                value={defaultMaterialSlug}
                onChange={(e) => setDefaultMaterialSlug(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="ext-cat-slug" className="block text-xs font-medium text-stone-700">
                Fallback Category Slug
              </label>
              <input
                id="ext-cat-slug"
                value={defaultCategorySlug}
                onChange={(e) => setDefaultCategorySlug(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
              />
            </div>
          </div>

          <label className="flex items-start gap-2 text-xs text-stone-800">
            <input
              type="checkbox"
              checked={permissionVerified}
              onChange={(e) => setPermissionVerified(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              I confirm Srinivas Jewellery & Works holds written authorization from the source owner
              to import product metadata and imagery as Draft entries.
            </span>
          </label>

          <div>
            <Button
              type="submit"
              size="sm"
              disabled={submitting}
              className="bg-stone-900 text-white hover:bg-stone-800"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{submitting ? "Fetching & Staging Drafts..." : "Import from Authorized Source"}</span>
            </Button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
        <h2 className="mb-4 text-sm font-semibold text-stone-900">
          Recent Import Jobs ({jobs.length})
        </h2>
        {jobs.length === 0 ? (
          <AdminEmptyState
            title="No import jobs recorded yet"
            description="Completed bulk CSV/Excel or authorized external import runs will appear here with draft counts, skipped duplicates, and downloadable row-level error reports."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2 pr-4 font-semibold">Source</th>
                  <th className="py-2 pr-4 font-semibold">Status</th>
                  <th className="py-2 pr-4 font-semibold">Rows (Draft / Skip / Err)</th>
                  <th className="py-2 pr-4 font-semibold">Created</th>
                  <th className="py-2 text-right font-semibold">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td className="py-2.5 pr-4 font-medium text-stone-900">
                      {job.sourceIdentifier}
                    </td>
                    <td className="py-2.5 pr-4">
                      <AdminStatusBadge
                        tone={job.status === "completed" ? "verified" : "pending"}
                      >
                        {job.status}
                      </AdminStatusBadge>
                    </td>
                    <td className="py-2.5 pr-4 text-stone-700">
                      {job.totalRows} total ({job.importedDrafts} draft / {job.skippedDuplicates} skip /{" "}
                      {job.failedRows} err)
                    </td>
                    <td className="py-2.5 pr-4 text-stone-500">
                      {new Date(job.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                    </td>
                    <td className="py-2.5 text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant="outlineDark"
                        className="h-7 text-[11px]"
                        onClick={() => downloadJobReport(job)}
                      >
                        Download CSV
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
