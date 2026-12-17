"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, UploadCloud } from "lucide-react";
import type { AdminMediaItem } from "@/server/repositories/admin-repository";
import {
  createMediaAssetAction,
  safeDeleteMediaAssetAction,
  updateMediaAssetAction,
} from "@/server/actions/catalogue-actions";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { MediaPreviewThumb } from "@/components/admin/MediaPickerModal";
import { Button } from "@/components/ui/button";

export function AdminMediaManager({ media }: { media: AdminMediaItem[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "image" | "video" | "ai">("all");
  const [editing, setEditing] = useState<AdminMediaItem | null>(null);
  const [altEn, setAltEn] = useState("");
  const [altTe, setAltTe] = useState("");
  const [sourceRef, setSourceRef] = useState("");
  const [usagePermission, setUsagePermission] = useState("owner_verified");
  const [isAiGenerated, setIsAiGenerated] = useState(false);

  // Manual URL registration (fallback before Phase 5 signed Cloudinary uploader)
  const [regPublicId, setRegPublicId] = useState("");
  const [regUrl, setRegUrl] = useState("");
  const [regType, setRegType] = useState<"image" | "video">("image");
  const [regFormat, setRegFormat] = useState<"webp" | "jpg" | "png" | "mp4">("webp");
  const [regAltEn, setRegAltEn] = useState("");

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const visible = useMemo(() => {
    return media.filter((item) => {
      if (filter === "image") return item.resourceType === "image";
      if (filter === "video") return item.resourceType === "video";
      if (filter === "ai") return item.isAiGenerated;
      return true;
    });
  }, [media, filter]);

  const openEdit = (item: AdminMediaItem) => {
    setEditing(item);
    setAltEn(item.altTextEn ?? "");
    setAltTe(item.altTextTe ?? "");
    setSourceRef(item.sourceReference ?? "");
    setUsagePermission(item.usagePermission);
    setIsAiGenerated(item.isAiGenerated);
    setFeedback(null);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setFeedback(null);
    const res = await updateMediaAssetAction({
      id: editing.id,
      altTextEn: altEn || null,
      altTextTe: altTe || null,
      sourceReference: sourceRef || null,
      usagePermission,
      isAiGenerated,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setEditing(null);
    setFeedback({ type: "success", message: "Media metadata & permission updated." });
    router.refresh();
  };

  const handleRegisterManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await createMediaAssetAction({
      cloudinaryPublicId: regPublicId,
      secureUrl: regUrl,
      resourceType: regType,
      fileFormat: regFormat,
      width: 1000,
      height: 1000,
      fileSizeBytes: 120000,
      altTextEn: regAltEn || null,
      usagePermission: "owner_verified",
      isAiGenerated: false,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setRegPublicId("");
    setRegUrl("");
    setRegAltEn("");
    setFeedback({ type: "success", message: `Media asset "${res.data.cloudinary_public_id}" registered.` });
    router.refresh();
  };

  const handleSafeDelete = async (item: AdminMediaItem) => {
    setBusy(true);
    setFeedback(null);
    const res = await safeDeleteMediaAssetAction(item.id);
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setFeedback({
      type: "success",
      message: `Removed unused media record "${item.cloudinaryPublicId}".`,
    });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <AdminAlertBanner
        type="info"
        title="Cloudinary Signed Upload Integration (Phase 5)"
        message="Direct browser-to-Cloudinary signed binary uploads (/api/admin/media/sign) and remote Cloudinary destroy() calls activate in Phase 5. Metadata editing, AI-provenance locking, and database Safe Delete reference checks are active now."
      />

      {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["all", "image", "video", "ai"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize ${
                filter === tab
                  ? "bg-stone-900 text-white"
                  : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
              }`}
            >
              {tab === "ai" ? "AI Showcase Only" : `${tab} (${tab === "all" ? media.length : media.filter((m) => m.resourceType === tab).length})`}
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled
          className="inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-md border border-stone-200 bg-stone-100 px-3 text-xs font-medium text-stone-400"
        >
          <UploadCloud className="h-4 w-4" />
          <span>Direct Upload (Phase 5 Cloudinary)</span>
        </button>
      </div>

      {/* Edit Modal / Inline Drawer */}
      {editing && (
        <form
          onSubmit={handleUpdate}
          className="space-y-3 rounded-xl border border-stone-300 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-900">
              Edit Asset Metadata: {editing.cloudinaryPublicId}
            </h2>
            <Button type="button" size="sm" variant="outlineDark" onClick={() => setEditing(null)}>
              Close
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={altEn}
              onChange={(e) => setAltEn(e.target.value)}
              placeholder="Alt text (English)"
              className="h-9 rounded-md border border-stone-300 px-3 text-xs"
            />
            <input
              value={altTe}
              onChange={(e) => setAltTe(e.target.value)}
              placeholder="Alt text (Telugu)"
              className="h-9 rounded-md border border-stone-300 px-3 text-xs"
            />
            <input
              value={sourceRef}
              onChange={(e) => setSourceRef(e.target.value)}
              placeholder="Source Reference (internal)"
              className="h-9 rounded-md border border-stone-300 px-3 text-xs"
            />
            <input
              value={usagePermission}
              onChange={(e) => setUsagePermission(e.target.value)}
              placeholder="Usage Permission (e.g. owner_verified)"
              className="h-9 rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800">
            <input
              type="checkbox"
              checked={isAiGenerated}
              onChange={(e) => setIsAiGenerated(e.target.checked)}
            />
            <span>Mark as AI-generated (blocks attaching to real stock products)</span>
          </label>
          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={busy}
              className="bg-stone-900 text-white hover:bg-stone-800"
            >
              Save Metadata
            </Button>
          </div>
        </form>
      )}

      {/* Asset Grid */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {visible.map((item) => (
          <div
            key={item.id}
            className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xs"
          >
            <MediaPreviewThumb
              url={item.secureUrl}
              alt={item.altTextEn || item.cloudinaryPublicId}
              resourceType={item.resourceType}
              className="aspect-square w-full rounded-none border-0"
            />
            <div className="flex flex-1 flex-col justify-between p-3 text-xs">
              <div>
                <p className="truncate font-semibold text-stone-900" title={item.cloudinaryPublicId}>
                  {item.cloudinaryPublicId}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-stone-500">
                  {item.altTextEn || "No EN alt text"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  <AdminStatusBadge tone="neutral">{item.fileFormat.toUpperCase()}</AdminStatusBadge>
                  <AdminStatusBadge tone="verified">{item.usagePermission}</AdminStatusBadge>
                  {item.isAiGenerated && <AdminStatusBadge tone="pending">AI</AdminStatusBadge>}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-stone-100 pt-2.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outlineDark"
                  className="h-7 px-2.5 text-[11px]"
                  onClick={() => openEdit(item)}
                >
                  Edit
                </Button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleSafeDelete(item)}
                  className="inline-flex h-7 items-center gap-1 rounded border border-stone-200 px-2 text-[11px] text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Safe Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Register Existing Cloudinary HTTPS Asset */}
      <form
        onSubmit={handleRegisterManual}
        className="space-y-3 rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
      >
        <h2 className="text-sm font-semibold text-stone-900">
          Register Pre-Uploaded Cloudinary HTTPS Asset Metadata
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            required
            value={regPublicId}
            onChange={(e) => setRegPublicId(e.target.value)}
            placeholder="cloudinary_public_id"
            className="h-9 rounded-md border border-stone-300 px-2.5 text-xs"
          />
          <input
            required
            type="url"
            value={regUrl}
            onChange={(e) => setRegUrl(e.target.value)}
            placeholder="https://res.cloudinary.com/..."
            className="h-9 rounded-md border border-stone-300 px-2.5 text-xs lg:col-span-2"
          />
          <select
            value={regType}
            onChange={(e) => {
              const t = e.target.value as "image" | "video";
              setRegType(t);
              setRegFormat(t === "video" ? "mp4" : "webp");
            }}
            className="h-9 rounded-md border border-stone-300 bg-white px-2.5 text-xs"
          >
            <option value="image">Image</option>
            <option value="video">Video</option>
          </select>
          <input
            value={regAltEn}
            onChange={(e) => setRegAltEn(e.target.value)}
            placeholder="Alt text (EN)"
            className="h-9 rounded-md border border-stone-300 px-2.5 text-xs"
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" size="sm" variant="outlineDark" disabled={busy}>
            Register Asset
          </Button>
        </div>
      </form>
    </div>
  );
}

