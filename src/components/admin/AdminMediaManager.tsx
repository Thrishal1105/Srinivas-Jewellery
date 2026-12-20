"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Film, Plus, RotateCcw, Search, UploadCloud } from "lucide-react";
import type { AdminMediaItem } from "@/server/repositories/admin-repository";
import {
  createMediaAssetAction,
  safeDeleteMediaAssetAction,
  updateMediaAssetAction,
} from "@/server/actions/catalogue-actions";
import { AdminMediaDrawer } from "@/components/admin/AdminMediaDrawer";
import {
  AdminEmptyState,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { AdminToastBanner } from "@/components/admin/AdminToastBanner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface UploadQueueItem {
  id: string;
  file: File;
  status: "uploading" | "done" | "error";
  progress: number;
  error?: string;
}

export function AdminMediaManager({ media }: { media: AdminMediaItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "video" | "ai">("all");
  const [usageFilter, setUsageFilter] = useState<"all" | "used" | "unused">("all");
  const [selected, setSelected] = useState<AdminMediaItem | null>(null);
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);

  // Manual URL registration tucked inside Advanced
  const [regPublicId, setRegPublicId] = useState("");
  const [regUrl, setRegUrl] = useState("");
  const [regType, setRegType] = useState<"image" | "video">("image");
  const [regFormat, setRegFormat] = useState<"webp" | "jpg" | "png" | "mp4">("webp");
  const [regAltEn, setRegAltEn] = useState("");

  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const uploadOneFile = async (entry: UploadQueueItem) => {
    const file = entry.file;
    const ext = (file.name.split(".").pop() ?? "").toLowerCase();
    const isVideo = ["mp4", "webm", "mov"].includes(ext) || file.type.startsWith("video/");
    const resourceType: "image" | "video" = isVideo ? "video" : "image";

    setQueue((prev) =>
      prev.map((q) =>
        q.id === entry.id ? { ...q, status: "uploading", progress: 20, error: undefined } : q,
      ),
    );

    try {
      const signRes = await fetch("/api/admin/media/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceType,
          fileFormat: ext || (isVideo ? "mp4" : "jpg"),
          fileSizeBytes: file.size,
          folder: "srinivas-jewellery/dev/products",
        }),
      });
      const signData = (await signRes.json()) as {
        signature?: string;
        timestamp?: number;
        apiKey?: string;
        folder?: string;
        allowedFormats?: string;
        uploadUrl?: string;
        error?: { message?: string };
      };
      if (!signRes.ok || !signData.signature || !signData.uploadUrl) {
        throw new Error(signData.error?.message ?? "Could not start upload.");
      }

      setQueue((prev) =>
        prev.map((q) => (q.id === entry.id ? { ...q, progress: 55 } : q)),
      );

      const form = new FormData();
      form.append("file", file);
      form.append("api_key", signData.apiKey!);
      form.append("timestamp", String(signData.timestamp!));
      form.append("signature", signData.signature);
      form.append("folder", signData.folder!);
      if (signData.allowedFormats) form.append("allowed_formats", signData.allowedFormats);

      const uploadRes = await fetch(signData.uploadUrl, { method: "POST", body: form });
      const uploaded = (await uploadRes.json()) as {
        public_id?: string;
        secure_url?: string;
        format?: string;
        width?: number;
        height?: number;
        bytes?: number;
        error?: { message?: string };
      };
      if (!uploadRes.ok || !uploaded.public_id || !uploaded.secure_url) {
        throw new Error(uploaded.error?.message ?? "Upload was rejected.");
      }

      setQueue((prev) =>
        prev.map((q) => (q.id === entry.id ? { ...q, progress: 85 } : q)),
      );

      const regRes = await createMediaAssetAction({
        cloudinaryPublicId: uploaded.public_id,
        secureUrl: uploaded.secure_url,
        resourceType,
        fileFormat: (uploaded.format ?? ext) as
          | "jpg"
          | "jpeg"
          | "png"
          | "webp"
          | "avif"
          | "mp4"
          | "webm"
          | "mov",
        width: uploaded.width && uploaded.width > 0 ? uploaded.width : 1000,
        height: uploaded.height && uploaded.height > 0 ? uploaded.height : 1000,
        fileSizeBytes: uploaded.bytes ?? file.size,
        altTextEn: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim(),
        altTextTe: null,
        sourceReference: "admin_signed_upload",
        usagePermission: "owner_verified",
        isAiGenerated: false,
      });

      if (!regRes.ok) {
        throw new Error("Could not save file details to your library.");
      }

      setQueue((prev) =>
        prev.map((q) => (q.id === entry.id ? { ...q, status: "done", progress: 100 } : q)),
      );
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed. Please try again.";
      setQueue((prev) =>
        prev.map((q) => (q.id === entry.id ? { ...q, status: "error", error: msg } : q)),
      );
      return false;
    }
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const batch: UploadQueueItem[] = files.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      file,
      status: "uploading",
      progress: 10,
    }));
    setQueue((prev) => [...batch, ...prev]);
    setFeedback(null);

    let successCount = 0;
    for (const item of batch) {
      const ok = await uploadOneFile(item);
      if (ok) successCount += 1;
    }

    if (successCount > 0) {
      setFeedback({
        type: "success",
        message: `Uploaded ${successCount} file${successCount === 1 ? "" : "s"} to your library.`,
      });
      router.refresh();
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return media.filter((item) => {
      if (typeFilter === "image" && item.resourceType !== "image") return false;
      if (typeFilter === "video" && item.resourceType !== "video") return false;
      if (typeFilter === "ai" && !item.isAiGenerated) return false;
      const usedCount = item.usages?.length ?? 0;
      if (usageFilter === "used" && usedCount === 0) return false;
      if (usageFilter === "unused" && usedCount > 0) return false;
      if (!q) return true;
      const usageText = (item.usages ?? []).map((u) => u.label).join(" ").toLowerCase();
      return (
        (item.altTextEn ?? "").toLowerCase().includes(q) ||
        (item.altTextTe ?? "").toLowerCase().includes(q) ||
        item.cloudinaryPublicId.toLowerCase().includes(q) ||
        usageText.includes(q)
      );
    });
  }, [media, search, typeFilter, usageFilter]);

  const handleSaveDetails = async (payload: {
    id: string;
    altTextEn: string | null;
    altTextTe: string | null;
    sourceReference: string | null;
    usagePermission: string;
    isAiGenerated: boolean;
  }) => {
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    const res = await updateMediaAssetAction(payload);
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: "Changes could not be saved. Please try again." });
      return;
    }
    setFeedback({ type: "success", message: "File details saved." });
    setSelected(null);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    const res = await safeDeleteMediaAssetAction(id);
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: "Could not delete this file right now." });
      return;
    }
    if (!res.data.deleted) {
      setFeedback({
        type: "error",
        message: "This file is still in use. Replace or remove it from those items first.",
      });
      return;
    }
    setSelected(null);
    setFeedback({ type: "success", message: "Unused file removed from your library." });
    router.refresh();
  };

  const handleManualRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    const res = await createMediaAssetAction({
      cloudinaryPublicId: regPublicId.trim(),
      secureUrl: regUrl.trim(),
      resourceType: regType,
      fileFormat: regFormat,
      width: 1000,
      height: 1000,
      fileSizeBytes: regType === "video" ? 2_000_000 : 120_000,
      altTextEn: regAltEn.trim() || null,
      altTextTe: null,
      sourceReference: "admin_manual_cloudinary_link",
      usagePermission: "owner_verified",
      isAiGenerated: false,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: "Could not add that link. Please check the URL." });
      return;
    }
    setRegPublicId("");
    setRegUrl("");
    setRegAltEn("");
    setFeedback({ type: "success", message: "Added media link to your library." });
    router.refresh();
  };

  const isUploadingAny = queue.some((q) => q.status === "uploading");

  return (
    <div className="space-y-4">
      {feedback && (
        <AdminToastBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Hidden Multi-File Picker */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
        className="hidden"
        onChange={handleFilesSelected}
      />

      {/* Primary Action + Search + Filter Bar (Chithrika Style) */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E8E1D5] bg-white p-3.5 sm:flex-row sm:items-center sm:p-4">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8A6520]/70"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or where it's used"
            aria-label="Search media library"
            className="h-10 w-full rounded-xl border border-[#E8E1D5] bg-[#FAF7F0]/60 pr-3 pl-10 text-sm text-[#141210] placeholder:text-[#7A7065] focus:border-[#C5A059] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "all" | "image" | "video" | "ai")}
            aria-label="Filter by media type"
            className="h-10 rounded-xl border border-[#E8E1D5] bg-white px-3 text-xs font-medium text-[#141210]"
          >
            <option value="all">All files</option>
            <option value="image">Photos only</option>
            <option value="video">Videos only</option>
            <option value="ai">AI visuals</option>
          </select>

          <select
            value={usageFilter}
            onChange={(e) => setUsageFilter(e.target.value as "all" | "used" | "unused")}
            aria-label="Filter by usage"
            className="h-10 rounded-xl border border-[#E8E1D5] bg-white px-3 text-xs font-medium text-[#141210]"
          >
            <option value="all">All usage</option>
            <option value="used">Used on website</option>
            <option value="unused">Unused</option>
          </select>

          <Button
            type="button"
            disabled={isUploadingAny}
            onClick={() => fileInputRef.current?.click()}
            className="h-10 rounded-xl bg-[#141210] px-4 text-xs font-semibold text-[#FAF7F0] hover:bg-[#2A241E]"
          >
            <Plus className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
            <span>{isUploadingAny ? "Uploading..." : "Add photos"}</span>
          </Button>
        </div>
      </div>

      {/* Multi-file Upload Progress Queue with Individual Retry */}
      {queue.length > 0 && (
        <div className="space-y-2 rounded-2xl border border-[#E8E1D5] bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#141210]">Uploads</p>
            {!isUploadingAny && (
              <button
                type="button"
                onClick={() => setQueue([])}
                className="text-[11px] font-medium text-[#5C534A] underline"
              >
                Clear list
              </button>
            )}
          </div>
          <div className="space-y-2">
            {queue.map((q) => (
              <div
                key={q.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F0E9DC] bg-[#FAF7F0]/60 px-3 py-2 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-[#141210]">{q.file.name}</p>
                  {q.status === "uploading" && (
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E1D5]">
                      <div
                        className="h-full rounded-full bg-[#C5A059] transition-all"
                        style={{ width: `${q.progress}%` }}
                      />
                    </div>
                  )}
                  {q.status === "error" && (
                    <p className="mt-0.5 text-[11px] text-rose-700">{q.error}</p>
                  )}
                </div>
                {q.status === "done" && <AdminStatusBadge tone="verified">Saved</AdminStatusBadge>}
                {q.status === "error" && (
                  <button
                    type="button"
                    onClick={() => uploadOneFile(q)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E8E1D5] bg-white px-2.5 text-[11px] font-medium text-[#141210] hover:bg-[#F3ECE0]"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* File Count */}
      <p className="px-1 text-xs text-[#5C534A]">
        {filtered.length} {filtered.length === 1 ? "file" : "files"}
      </p>

      {/* Media Grid (Chithrika Spacious 3-4 Col Cards) */}
      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No photos or videos found"
          description="Upload new jewellery photos or adjust your search and filters."
          action={
            <Button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl bg-[#141210] text-xs font-semibold text-[#FAF7F0]"
            >
              <UploadCloud className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
              <span>Add photos</span>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => {
            const title =
              item.altTextEn || item.cloudinaryPublicId.split("/").pop() || "Media file";
            const usageCount = item.usages?.length ?? 0;
            const subtitle =
              usageCount > 0
                ? item.usages![0]!.label + (usageCount > 1 ? ` +${usageCount - 1}` : "")
                : "Not used yet";
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className="group overflow-hidden rounded-2xl border border-[#E8E1D5] bg-white text-left transition-colors hover:border-[#C5A059]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3ECE0]">
                  {item.resourceType === "video" ? (
                    <div className="flex h-full flex-col items-center justify-center gap-1.5 text-[#5C534A]">
                      <Film className="h-7 w-7 text-[#8A6520]" aria-hidden="true" />
                      <span className="text-[11px] font-medium uppercase">{item.fileFormat}</span>
                    </div>
                  ) : (
                    <Image
                      src={item.secureUrl}
                      alt={title}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate text-sm font-medium text-[#141210]">{title}</p>
                  <p
                    className={cn(
                      "mt-0.5 truncate text-xs",
                      usageCount > 0 ? "text-[#5C534A]" : "text-[#8A6520]",
                    )}
                  >
                    {subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Advanced: Manual Cloudinary Link Registration (Collapsed) */}
      <details className="rounded-2xl border border-[#E8E1D5] bg-white p-4">
        <summary className="cursor-pointer text-xs font-semibold text-[#5C534A]">
          Advanced: add an existing Cloudinary link manually
        </summary>
        <form onSubmit={handleManualRegister} className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <input
            required
            value={regPublicId}
            onChange={(e) => setRegPublicId(e.target.value)}
            placeholder="Public ID"
            className="h-9 rounded-lg border border-[#E8E1D5] px-2.5 text-xs"
          />
          <input
            required
            type="url"
            value={regUrl}
            onChange={(e) => setRegUrl(e.target.value)}
            placeholder="https://res.cloudinary.com/..."
            className="h-9 rounded-lg border border-[#E8E1D5] px-2.5 text-xs"
          />
          <select
            value={regType}
            onChange={(e) => setRegType(e.target.value as "image" | "video")}
            className="h-9 rounded-lg border border-[#E8E1D5] bg-white px-2 text-xs"
          >
            <option value="image">Photo</option>
            <option value="video">Video</option>
          </select>
          <select
            value={regFormat}
            onChange={(e) => setRegFormat(e.target.value as "webp" | "jpg" | "png" | "mp4")}
            className="h-9 rounded-lg border border-[#E8E1D5] bg-white px-2 text-xs"
          >
            <option value="webp">webp</option>
            <option value="jpg">jpg</option>
            <option value="png">png</option>
            <option value="mp4">mp4</option>
          </select>
          <input
            value={regAltEn}
            onChange={(e) => setRegAltEn(e.target.value)}
            placeholder="Short title (optional)"
            className="h-9 rounded-lg border border-[#E8E1D5] px-2.5 text-xs"
          />
          <div className="sm:col-span-2 lg:col-span-5">
            <Button
              type="submit"
              size="sm"
              disabled={busy}
              className="rounded-lg bg-[#141210] text-xs text-[#FAF7F0]"
            >
              Add link
            </Button>
          </div>
        </form>
      </details>

      <AdminMediaDrawer
        key={selected?.id ?? "closed"}
        item={selected}
        busy={busy}
        onClose={() => setSelected(null)}
        onSave={handleSaveDetails}
        onDelete={handleDelete}
      />
    </div>
  );
}
