#!/usr/bin/env node
/**
 * Backup & Verification Export Script for Srinivas Jewellery & Works
 * - Dumps Supabase PostgreSQL schema & data using pg_dump (--format=custom)
 * - Exports media_library & product_media manifest JSON + SHA-256 checksums
 * - Optionally encrypts artifacts with AES-256-GCM when BACKUP_ENCRYPTION_KEY is set
 *
 * Usage:
 *   node scripts/backup/export-backup.mjs --dry-run
 *   node scripts/backup/export-backup.mjs --output-dir backups/nightly
 */
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const outFlagIdx = args.indexOf("--output-dir");
const outDir = path.resolve(
  process.cwd(),
  outFlagIdx !== -1 && args[outFlagIdx + 1] ? args[outFlagIdx + 1] : "backups/export",
);

const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const dumpPath = path.join(outDir, `sjw-db-${timestamp}.dump`);
const manifestPath = path.join(outDir, `sjw-media-manifest-${timestamp}.json`);
const checksumPath = path.join(outDir, `sjw-checksums-${timestamp}.sha256`);

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
}

function encryptAes256Gcm(sourcePath, keyRaw) {
  const key = crypto.createHash("sha256").update(keyRaw).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const plaintext = fs.readFileSync(sourcePath);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const outPath = `${sourcePath}.enc`;
  fs.writeFileSync(outPath, Buffer.concat([iv, authTag, ciphertext]));
  fs.unlinkSync(sourcePath);
  return outPath;
}

if (dryRun) {
  console.log(
    JSON.stringify(
      {
        mode: "dry-run",
        databaseUrlConfigured: Boolean(process.env.DATABASE_URL?.trim()),
        supabaseConfigured: Boolean(
          process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
            process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
        ),
        encryptionEnabled: Boolean(process.env.BACKUP_ENCRYPTION_KEY?.trim()),
        plannedDumpPath: dumpPath,
        plannedManifestPath: manifestPath,
      },
      null,
      2,
    ),
  );
  process.exit(0);
}

const dbUrl = process.env.DATABASE_URL?.trim();
if (!dbUrl) {
  console.error("DATABASE_URL is required to execute pg_dump backup.");
  process.exit(1);
}

function resolvePgDumpBinary() {
  if (process.platform === "win32") {
    const pgBase = "C:\\Program Files\\PostgreSQL";
    if (fs.existsSync(pgBase)) {
      for (const dir of fs.readdirSync(pgBase).sort().reverse()) {
        const candidate = path.join(pgBase, dir, "bin", "pg_dump.exe");
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  return "pg_dump";
}

fs.mkdirSync(outDir, { recursive: true });

execFileSync(
  resolvePgDumpBinary(),
  ["--format=custom", "--no-owner", "--no-privileges", "--file", dumpPath, dbUrl],
  { stdio: "inherit" },
);

// Optional Supabase media library manifest
const mediaManifest = {
  exportedAt: new Date().toISOString(),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? null,
  cloudinaryCloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? null,
  mediaAssets: [],
};

if (process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
  const { createClient } = await import("@supabase/supabase-js");
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL.trim(),
    process.env.SUPABASE_SERVICE_ROLE_KEY.trim(),
    { auth: { persistSession: false } },
  );
  const { data } = await admin
    .from("media_library")
    .select("id, cloudinary_public_id, secure_url, resource_type, file_format, is_ai_generated, created_at")
    .order("created_at", { ascending: false });
  mediaManifest.mediaAssets = data ?? [];
}

fs.writeFileSync(manifestPath, JSON.stringify(mediaManifest, null, 2));

const encKey = process.env.BACKUP_ENCRYPTION_KEY?.trim();
const finalDump = encKey ? encryptAes256Gcm(dumpPath, encKey) : dumpPath;
const finalManifest = encKey ? encryptAes256Gcm(manifestPath, encKey) : manifestPath;

const checksums = [
  `${sha256File(finalDump)}  ${path.basename(finalDump)}`,
  `${sha256File(finalManifest)}  ${path.basename(finalManifest)}`,
].join("\n");
fs.writeFileSync(checksumPath, `${checksums}\n`);

console.log(
  JSON.stringify(
    {
      ok: true,
      encrypted: Boolean(encKey),
      files: [finalDump, finalManifest, checksumPath],
    },
    null,
    2,
  ),
);
