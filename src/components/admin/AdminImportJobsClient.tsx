"use client";

import React from "react";
import { Download, ShieldAlert } from "lucide-react";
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
    const lines = [
      ["row", "sku", "reason"].map(escapeCsvCell).join(","),
      ...errors.map((err) => {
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

  return (
    <div className="space-y-6">
      <AdminAlertBanner
        type="info"
        title={
          mode === "bulk"
            ? "Bulk CSV / Excel Parser Activates in Phase 5"
            : "SSRF-Hardened Authorized External Importer Activates in Phase 5"
        }
        message={
          mode === "bulk"
            ? "This module is wired to live public.import_jobs tracking, draft-only staging enforcement, and formula-safe CSV template/error-report exports. Automated .csv/.xlsx server parsing (/api/admin/import) completes in Phase 5."
            : "All external imports require pre-approved permission-verified source domains, HTTPS-only URLs, DNS private-IP SSRF blocking, and strict Draft staging. Execution hooks activate in Phase 5 once allowlisted sources are configured."
        }
      />

      {mode === "bulk" ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <div>
            <h2 className="text-sm font-semibold text-stone-900">Import Template & Validation Gate</h2>
            <p className="mt-1 text-xs text-stone-600">
              All imported products stage as Draft (`status = draft`) until owner review. Zero prices allowed.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outlineDark" onClick={downloadTemplate}>
              <Download className="h-3.5 w-3.5" />
              <span>Download CSV Template</span>
            </Button>
            <button
              type="button"
              disabled
              className="inline-flex h-9 cursor-not-allowed items-center rounded-md border border-stone-200 bg-stone-100 px-3 text-xs font-medium text-stone-400"
            >
              Upload & Stage File (Phase 5)
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div className="text-xs leading-relaxed text-stone-700">
              <p className="font-semibold text-stone-900">SSRF & Copyright Compliance Gate</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                <li>Only HTTPS URLs on owner-approved, permission-granted partner domains are permitted.</li>
                <li>Loopback (`127.0.0.0/8`, `::1`), RFC1918 private networks, and cloud metadata (`169.254.0.0/16`) are blocked before socket connection.</li>
                <li>Third-party scraping without written authorization is strictly prohibited.</li>
              </ul>
            </div>
          </div>
        </div>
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

