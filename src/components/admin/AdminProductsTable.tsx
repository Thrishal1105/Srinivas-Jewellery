"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, ExternalLink, Pencil, RotateCcw, Search } from "lucide-react";
import type {
  AdminCategoryItem,
  AdminCollectionItem,
  AdminMaterialItem,
  AdminProductListItem,
} from "@/server/repositories/admin-repository";
import {
  archiveProductAction,
  bulkProductsAction,
  restoreProductAction,
} from "@/server/actions/catalogue-actions";
import {
  AdminAlertBanner,
  AdminEmptyState,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { MediaPreviewThumb } from "@/components/admin/MediaPickerModal";
import { Button } from "@/components/ui/button";

export function AdminProductsTable({
  products,
  materials,
  categories,
  collections,
}: {
  products: AdminProductListItem[];
  materials: AdminMaterialItem[];
  categories: AdminCategoryItem[];
  collections: AdminCollectionItem[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [materialFilter, setMaterialFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("active");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkCollectionId, setBulkCollectionId] = useState(collections[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((item) => {
      if (statusFilter === "active" && item.isArchived) return false;
      if (statusFilter === "published" && (item.isArchived || item.status !== "published"))
        return false;
      if (statusFilter === "draft" && (item.isArchived || item.status !== "draft")) return false;
      if (statusFilter === "archived" && !item.isArchived) return false;
      if (materialFilter && item.materialId !== materialFilter) return false;
      if (categoryFilter && item.categoryId !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.titleEn.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [products, query, materialFilter, categoryFilter, statusFilter]);

  const toggleAllVisible = () => {
    const visibleIds = filtered.map((p) => p.id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : visibleIds);
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const runBulk = async (
    action: "publish" | "draft" | "archive" | "restore" | "assign_collection",
  ) => {
    if (selectedIds.length === 0) return;
    setBusy(true);
    setFeedback(null);
    const res = await bulkProductsAction({
      productIds: selectedIds,
      action,
      collectionId: action === "assign_collection" ? bulkCollectionId : undefined,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setSelectedIds([]);
    setFeedback({
      type: "success",
      message: `Bulk ${action.replace("_", " ")} applied to ${res.data.updatedCount} product(s).`,
    });
    router.refresh();
  };

  const runSingleArchiveToggle = async (item: AdminProductListItem) => {
    setBusy(true);
    setFeedback(null);
    const res = item.isArchived
      ? await restoreProductAction(item.id)
      : await archiveProductAction(item.id);
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setFeedback({
      type: "success",
      message: item.isArchived
        ? `"${item.titleEn}" restored as Draft for review.`
        : `"${item.titleEn}" archived and removed from public storefront.`,
    });
    router.refresh();
  };

  return (
    <div className="min-w-0 space-y-4">
      {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

      {/* Filter Bar */}
      <div className="grid gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-stone-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product title, SKU, or slug..."
            aria-label="Search admin products"
            className="h-9 w-full rounded-md border border-stone-300 pr-3 pl-9 text-xs"
          />
        </div>
        <select
          value={materialFilter}
          onChange={(e) => setMaterialFilter(e.target.value)}
          aria-label="Filter by material"
          className="h-9 rounded-md border border-stone-300 bg-white px-2.5 text-xs"
        >
          <option value="">All Materials</option>
          {materials.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nameEn}
            </option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
          className="h-9 rounded-md border border-stone-300 bg-white px-2.5 text-xs"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nameEn}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by publication status"
          className="h-9 rounded-md border border-stone-300 bg-white px-2.5 text-xs"
        >
          <option value="active">Non-Archived ({products.filter((p) => !p.isArchived).length})</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
          <option value="archived">Archived</option>
          <option value="all">All Statuses</option>
        </select>
      </div>

      {/* Bulk Toolbar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-300 bg-stone-100 px-4 py-3">
          <span className="text-xs font-semibold text-stone-900">
            {selectedIds.length} product(s) selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              disabled={busy}
              onClick={() => runBulk("publish")}
              className="bg-emerald-700 text-white hover:bg-emerald-800"
            >
              Publish
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outlineDark"
              disabled={busy}
              onClick={() => runBulk("draft")}
            >
              Set Draft
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outlineDark"
              disabled={busy}
              onClick={() => runBulk("archive")}
            >
              Archive
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outlineDark"
              disabled={busy}
              onClick={() => runBulk("restore")}
            >
              Restore
            </Button>
            {collections.length > 0 && (
              <div className="flex items-center gap-1.5">
                <select
                  value={bulkCollectionId}
                  onChange={(e) => setBulkCollectionId(e.target.value)}
                  aria-label="Collection for bulk assignment"
                  className="h-9 rounded-md border border-stone-300 bg-white px-2 text-xs"
                >
                  {collections.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.nameEn}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  size="sm"
                  variant="outlineDark"
                  disabled={busy}
                  onClick={() => runBulk("assign_collection")}
                >
                  Add to Collection
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No products match these filters"
          description="Try clearing search filters or create a new jewellery item."
          action={
            <Link
              href="/admin/products/new"
              className="inline-flex h-9 items-center rounded-md bg-stone-900 px-3.5 text-xs font-semibold text-white hover:bg-stone-800"
            >
              + Add Product
            </Link>
          }
        />
      ) : (
        <div className="w-full max-w-full overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-xs">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-stone-600">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all visible products"
                    checked={
                      filtered.length > 0 &&
                      filtered.every((p) => selectedIds.includes(p.id))
                    }
                    onChange={toggleAllVisible}
                  />
                </th>
                <th className="py-3 pr-4 font-semibold">Product</th>
                <th className="py-3 pr-4 font-semibold">Material / Category</th>
                <th className="py-3 pr-4 font-semibold">Specs & Media</th>
                <th className="py-3 pr-4 font-semibold">Status</th>
                <th className="py-3 pr-4 font-semibold">Telugu</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Select ${item.titleEn}`}
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleOne(item.id)}
                    />
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <MediaPreviewThumb
                        url={item.primaryImageUrl}
                        alt={item.titleEn}
                        resourceType="image"
                        className="h-11 w-11 shrink-0"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/admin/products/${item.id}`}
                          className="font-semibold text-stone-900 hover:underline"
                        >
                          {item.titleEn}
                        </Link>
                        <p className="text-[11px] text-stone-500">
                          {item.sku} • /{item.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-stone-700">
                    <p className="font-medium">{item.materialName}</p>
                    <p className="text-[11px] text-stone-500">{item.categoryName}</p>
                  </td>
                  <td className="py-3 pr-4 text-stone-700">
                    <p>
                      {item.purityCode ?? "—"} •{" "}
                      {item.weightGrams ? `${item.weightGrams} g` : "No weight"}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {item.imageCount} img{item.imageCount === 1 ? "" : "s"}
                      {item.hasVideo ? " + 1 video" : ""}
                    </p>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex flex-wrap gap-1.5">
                      {item.isArchived ? (
                        <AdminStatusBadge tone="archived">Archived</AdminStatusBadge>
                      ) : (
                        <AdminStatusBadge tone={item.status}>
                          {item.status === "published" ? "Published" : "Draft"}
                        </AdminStatusBadge>
                      )}
                      <AdminStatusBadge tone={item.availabilityStatus}>
                        {item.availabilityStatus.replaceAll("_", " ")}
                      </AdminStatusBadge>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    {item.hasApprovedTe ? (
                      <AdminStatusBadge tone="verified">Approved TE</AdminStatusBadge>
                    ) : item.titleTe ? (
                      <AdminStatusBadge tone="pending">Pending Review</AdminStatusBadge>
                    ) : (
                      <AdminStatusBadge tone="error">Missing TE</AdminStatusBadge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/products/${item.id}`}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 text-[11px] font-medium text-stone-800 hover:bg-stone-100"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </Link>
                      <Link
                        href={`/en/product/${item.slug}?preview=1`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 text-[11px] font-medium text-stone-800 hover:bg-stone-100"
                        title="Open secure AAL2 owner preview (noindex, uncached)"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Preview</span>
                      </Link>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => runSingleArchiveToggle(item)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 text-[11px] font-medium text-stone-800 hover:bg-stone-100 disabled:opacity-50"
                      >
                        {item.isArchived ? (
                          <>
                            <RotateCcw className="h-3 w-3" />
                            <span>Restore</span>
                          </>
                        ) : (
                          <>
                            <Archive className="h-3 w-3" />
                            <span>Archive</span>
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
