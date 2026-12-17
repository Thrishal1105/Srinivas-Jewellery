#!/usr/bin/env node
/**
 * Manual CLI helper to validate & stage CSV/XLSX catalogue spreadsheets into Draft products.
 * Usage:
 *   node scripts/importer/run-import.mjs --file path/to/catalog.csv --dry-run
 *   node scripts/importer/run-import.mjs --file path/to/catalog.xlsx --apply
 */
import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import { readSheet } from "read-excel-file/node";

const args = process.argv.slice(2);
const fileFlagIdx = args.indexOf("--file");
const apply = args.includes("--apply");

if (fileFlagIdx === -1 || !args[fileFlagIdx + 1]) {
  console.error("Usage: node scripts/importer/run-import.mjs --file <path.csv|path.xlsx> [--dry-run|--apply]");
  process.exit(1);
}

const targetPath = path.resolve(process.cwd(), args[fileFlagIdx + 1]);
if (!fs.existsSync(targetPath)) {
  console.error(`File not found: ${targetPath}`);
  process.exit(1);
}

const ext = path.extname(targetPath).toLowerCase();
let rows = [];

if (ext === ".csv") {
  const csvText = fs.readFileSync(targetPath, "utf-8");
  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, "_"),
  });
  rows = parsed.data;
} else if (ext === ".xlsx") {
  const buf = fs.readFileSync(targetPath);
  const sheet = await readSheet(buf);
  const headers = (sheet[0] ?? []).map((cell) =>
    String(cell ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_"),
  );
  for (let i = 1; i < sheet.length; i++) {
    const r = sheet[i] ?? [];
    const obj = {};
    let nonEmpty = false;
    for (let c = 0; c < headers.length; c++) {
      if (!headers[c]) continue;
      if (r[c] !== null && r[c] !== undefined && String(r[c]).trim() !== "") {
        nonEmpty = true;
      }
      obj[headers[c]] = r[c] ?? "";
    }
    if (nonEmpty) rows.push(obj);
  }
} else {
  console.error("Only .csv and .xlsx files are supported.");
  process.exit(1);
}

const forbiddenPriceKeys = new Set(["price", "mrp", "cost", "rate", "amount", "selling_price", "offer_price"]);
let invalidPriceCount = 0;
for (const row of rows) {
  for (const k of Object.keys(row)) {
    if (forbiddenPriceKeys.has(k) && String(row[k] ?? "").trim() !== "") {
      invalidPriceCount += 1;
    }
  }
}

console.log(
  JSON.stringify(
    {
      mode: apply ? "apply" : "dry-run",
      file: path.basename(targetPath),
      totalRows: rows.length,
      invalidPriceRows: invalidPriceCount,
      sampleFirstRow: rows[0] ?? null,
      note: "For authenticated full DB staging via owner MFA, upload the sheet inside Admin -> Bulk Import (/admin/imports/bulk).",
    },
    null,
    2,
  ),
);
