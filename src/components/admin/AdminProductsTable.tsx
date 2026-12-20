"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  ExternalLink,
  Gem,
  LayoutGrid,
  List,
  MoreVertical,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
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
import { AdminConfirmDialog } from "@/components/admin/AdminConfirmDialog";
import {
  AdminEmptyState,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { AdminToastBanner } from "@/components/admin/AdminToastBanner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 24;

const AVAILABILITY_LABELS: Record<string, string> = {
  in_stock: "In stock",
  out_of_stock: "Out of stock",
  made_to_order: "Made to order",
};

export function AdminProductsTable({
  products,
  materials,
  categories,
  collections,
  initialStatusFilter = "active",
}: {
  products: AdminProductListItem[];
  materials: AdminMaterialItem[];
  categories: AdminCategoryItem[];
  collections: AdminCollectionItem[];
  initialStatusFilter?: string;
}) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [materialFilter, setMaterialFilter] = useState("");
  const [collectionFilter, setCollectionFilter] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkCollectionId, setBulkCollectionId] = useState(collections[0]?.id ?? "");
  const [confirmItem, setConfirmItem] = useState<{
    item: AdminProductListItem;
    action: "archive" | "restore";
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const activeSecondaryCount = [
    materialFilter,
    collectionFilter,
    availabilityFilter,
    statusFilter !== "active" ? statusFilter : "",
  ].filter(Boolean).length;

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
      if (collectionFilter && !(item.collectionIds ?? []).includes(collectionFilter)) return false;
      if (availabilityFilter && item.availabilityStatus !== availabilityFilter) return false;
      if (!q) return true;
      return (
        item.titleEn.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [
    products,
    query,
    materialFilter,
    categoryFilter,
    collectionFilter,
    availabilityFilter,
    statusFilter,
  ]);

  const visibleItems = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const clearFilters = () => {
    setQuery("");
    setCategoryFilter("");
    setMaterialFilter("");
    setCollectionFilter("");
    setAvailabilityFilter("");
    setStatusFilter("active");
    setVisibleCount(PAGE_SIZE);
  };

  const toggleAllVisible = () => {
    const ids = visibleItems.map((p) => p.id);
    const allSelected = ids.length > 0 && ids.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : ids);
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const runBulk = async (
    action: "publish" | "draft" | "archive" | "restore" | "assign_collection",
  ) => {
    if (selectedIds.length === 0 || busy) return;
    setBusy(true);
    setFeedback(null);
    const res = await bulkProductsAction({
      productIds: selectedIds,
      action,
      collectionId: action === "assign_collection" ? bulkCollectionId : undefined,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: "Changes could not be saved. Please try again." });
      return;
    }
    setSelectedIds([]);
    setFeedback({
      type: "success",
      message: `Updated ${res.data.updatedCount} jewellery item(s). Website updated.`,
    });
    router.refresh();
  };

  const runSingleStatus = async (item: AdminProductListItem, action: "publish" | "draft") => {
    if (busy) return;
    setOpenMenuId(null);
    setBusy(true);
    setFeedback(null);
    const res = await bulkProductsAction({ productIds: [item.id], action });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: "Changes could not be saved. Please try again." });
      return;
    }
    setFeedback({
      type: "success",
      message:
        action === "publish"
          ? `"${item.titleEn}" is now live on your website.`
          : `"${item.titleEn}" moved back to draft.`,
    });
    router.refresh();
  };

  const runConfirmedArchiveToggle = async () => {
    if (!confirmItem || busy) return;
    const { item, action } = confirmItem;
    setBusy(true);
    setFeedback(null);
    const res =
      action === "restore"
        ? await restoreProductAction(item.id)
        : await archiveProductAction(item.id);
    setBusy(false);
    setConfirmItem(null);
    if (!res.ok) {
      setFeedback({ type: "error", message: "Changes could not be saved. Please try again." });
      return;
    }
    setFeedback({
      type: "success",
      message:
        action === "restore"
          ? `"${item.titleEn}" restored as a draft.`
          : `"${item.titleEn}" archived and hidden from your website.`,
    });
    router.refresh();
  };

  return (
    <div className="min-w-0 space-y-4">
      {feedback && (
        <AdminToastBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Primary Search & Category Row + Secondary Filters Toggle */}
      <div className="space-y-3 rounded-2xl border border-[#E8E1D5] bg-white p-3.5 sm:p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8A6520]/70"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search by jewellery name or SKU..."
              aria-label="Search jewellery"
              className="h-10 w-full rounded-xl border border-[#E8E1D5] bg-[#FAF7F0]/60 pr-3 pl-10 text-sm text-[#141210] placeholder:text-[#7A7065] focus:border-[#C5A059] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Filter by category"
              className="h-10 min-w-[140px] flex-1 rounded-xl border border-[#E8E1D5] bg-white px-3 text-xs font-medium text-[#141210] sm:flex-none"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              aria-expanded={filtersOpen}
              className={cn(
                "inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors",
                filtersOpen || activeSecondaryCount > 0
                  ? "border-[#C5A059] bg-[#F3ECE0] text-[#141210]"
                  : "border-[#E8E1D5] bg-white text-[#4A433D] hover:bg-[#FAF7F0]",
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Filters{activeSecondaryCount > 0 ? ` (${activeSecondaryCount})` : ""}</span>
            </button>

            <div
              className="inline-flex h-10 items-center rounded-xl border border-[#E8E1D5] bg-[#FAF7F0] p-0.5"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                aria-label="Card grid view"
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
                  viewMode === "grid" ? "bg-white text-[#141210] shadow-xs" : "text-[#6B6157]",
                )}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-pressed={viewMode === "table"}
                aria-label="Compact table view"
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
                  viewMode === "table" ? "bg-white text-[#141210] shadow-xs" : "text-[#6B6157]",
                )}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Secondary Filters */}
        {filtersOpen && (
          <div className="grid gap-2.5 border-t border-[#F0E9DC] pt-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              value={materialFilter}
              onChange={(e) => {
                setMaterialFilter(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Filter by material"
              className="h-10 rounded-xl border border-[#E8E1D5] bg-white px-3 text-xs text-[#141210]"
            >
              <option value="">All materials</option>
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nameEn}
                </option>
              ))}
            </select>

            <select
              value={collectionFilter}
              onChange={(e) => {
                setCollectionFilter(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Filter by collection"
              className="h-10 rounded-xl border border-[#E8E1D5] bg-white px-3 text-xs text-[#141210]"
            >
              <option value="">All collections</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
            </select>

            <select
              value={availabilityFilter}
              onChange={(e) => {
                setAvailabilityFilter(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Filter by availability"
              className="h-10 rounded-xl border border-[#E8E1D5] bg-white px-3 text-xs text-[#141210]"
            >
              <option value="">All availability</option>
              <option value="in_stock">In stock</option>
              <option value="out_of_stock">Out of stock</option>
              <option value="made_to_order">Made to order</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Filter by status"
              className="h-10 rounded-xl border border-[#E8E1D5] bg-white px-3 text-xs text-[#141210]"
            >
              <option value="active">
                Active ({products.filter((p) => !p.isArchived).length})
              </option>
              <option value="published">Live on website</option>
              <option value="draft">Drafts</option>
              <option value="archived">Archived</option>
              <option value="all">All items</option>
            </select>
          </div>
        )}
      </div>

      {/* Item Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#5C534A]">
        <span>
          {filtered.length} {filtered.length === 1 ? "item" : "items"}
        </span>
        {(query || categoryFilter || activeSecondaryCount > 0) && (
          <button
            type="button"
            onClick={clearFilters}
            className="font-medium text-[#722F37] underline underline-offset-2"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Bulk Action Bar (Table Mode) */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C5A059]/45 bg-[#F3ECE0] px-4 py-3">
          <span className="text-xs font-semibold text-[#141210]">
            {selectedIds.length} selected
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
              className="border-[#E8E1D5] bg-white text-[#141210]"
            >
              Move to draft
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outlineDark"
              disabled={busy}
              onClick={() => runBulk("archive")}
              className="border-[#E8E1D5] bg-white text-[#141210]"
            >
              Archive
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outlineDark"
              disabled={busy}
              onClick={() => runBulk("restore")}
              className="border-[#E8E1D5] bg-white text-[#141210]"
            >
              Restore
            </Button>
            {collections.length > 0 && (
              <div className="flex items-center gap-1.5">
                <select
                  value={bulkCollectionId}
                  onChange={(e) => setBulkCollectionId(e.target.value)}
                  aria-label="Collection to assign"
                  className="h-8 rounded-lg border border-[#E8E1D5] bg-white px-2 text-xs text-[#141210]"
                >
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  size="sm"
                  variant="outlineDark"
                  disabled={busy}
                  onClick={() => runBulk("assign_collection")}
                  className="border-[#E8E1D5] bg-white text-[#141210]"
                >
                  Add to collection
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No matching jewellery"
          description="Try clearing your search or filters, or add a new jewellery piece to your collection."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                variant="outlineDark"
                size="sm"
                onClick={clearFilters}
                className="border-[#E8E1D5] text-[#141210]"
              >
                Clear filters
              </Button>
              <Link
                href="/admin/products/new"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#141210] px-4 text-xs font-semibold text-[#FAF7F0]"
              >
                <Plus className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                <span>Add jewellery</span>
              </Link>
            </div>
          }
        />
      ) : viewMode === "grid" ? (
        /* Default Visual Product Card Grid */
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleItems.map((item) => {
            const menuOpen = openMenuId === item.id;
            return (
              <article
                key={item.id}
                className="group relative flex flex-col overflow-visible rounded-2xl border border-[#E8E1D5] bg-white transition-colors hover:border-[#C5A059]"
              >
                <Link
                  href={`/admin/products/${item.id}`}
                  className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-[#F3ECE0]"
                >
                  {item.primaryImageUrl ? (
                    <Image
                      src={item.primaryImageUrl}
                      alt={item.titleEn}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#8A6520]/45">
                      <Gem className="h-9 w-9" aria-hidden="true" />
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/products/${item.id}`}
                        className="block truncate text-sm font-semibold text-[#141210] hover:text-[#722F37]"
                      >
                        {item.titleEn}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-[#5C534A]">
                        {[item.materialName, item.categoryName].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <AdminStatusBadge
                      tone={item.isArchived ? "archived" : item.status}
                    >
                      {item.isArchived
                        ? "Archived"
                        : item.status === "published"
                          ? "Live"
                          : "Draft"}
                    </AdminStatusBadge>
                    <AdminStatusBadge tone={item.availabilityStatus}>
                      {AVAILABILITY_LABELS[item.availabilityStatus] ?? item.availabilityStatus}
                    </AdminStatusBadge>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F0E9DC] pt-3">
                    <Link
                      href={`/admin/products/${item.id}`}
                      className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E8E1D5] bg-[#FAF7F0]/60 px-3 text-xs font-medium text-[#141210] hover:border-[#C5A059] hover:bg-[#F3ECE0]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Link>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setOpenMenuId(menuOpen ? null : item.id)}
                        aria-label={`More actions for ${item.titleEn}`}
                        aria-expanded={menuOpen}
                        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[#E8E1D5] bg-white text-[#4A433D] hover:bg-[#FAF7F0]"
                      >
                        <MoreVertical className="h-4 w-4" aria-hidden="true" />
                      </button>

                      {menuOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-20"
                            onClick={() => setOpenMenuId(null)}
                            aria-hidden="true"
                          />
                          <div className="absolute right-0 bottom-10 z-30 w-44 rounded-xl border border-[#E8E1D5] bg-white py-1.5 shadow-lg">
                            <Link
                              href={`/en/preview/${item.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setOpenMenuId(null)}
                              className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#141210] hover:bg-[#FAF7F0]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Preview</span>
                            </Link>
                            {!item.isArchived && item.status !== "published" && (
                              <button
                                type="button"
                                onClick={() => runSingleStatus(item, "publish")}
                                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-emerald-800 hover:bg-emerald-50"
                              >
                                <span>Publish live</span>
                              </button>
                            )}
                            {!item.isArchived && item.status === "published" && (
                              <button
                                type="button"
                                onClick={() => runSingleStatus(item, "draft")}
                                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-[#7A591E] hover:bg-[#FBF6EC]"
                              >
                                <span>Move to draft</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setConfirmItem({
                                  item,
                                  action: item.isArchived ? "restore" : "archive",
                                });
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-[#722F37] hover:bg-rose-50"
                            >
                              {item.isArchived ? (
                                <>
                                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Restore</span>
                                </>
                              ) : (
                                <>
                                  <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Archive</span>
                                </>
                              )}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* Compact Bulk Operations Table View */
        <div className="overflow-x-auto rounded-2xl border border-[#E8E1D5] bg-white">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-[#E8E1D5] bg-[#FAF7F0] text-[11px] font-semibold tracking-wide text-[#5C534A] uppercase">
              <tr>
                <th className="px-3 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all visible jewellery"
                    checked={
                      visibleItems.length > 0 &&
                      visibleItems.every((p) => selectedIds.includes(p.id))
                    }
                    onChange={toggleAllVisible}
                  />
                </th>
                <th className="px-3 py-3">Jewellery</th>
                <th className="px-3 py-3">Material &amp; category</th>
                <th className="px-3 py-3">Availability</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E9DC]">
              {visibleItems.map((item) => (
                <tr key={item.id} className="hover:bg-[#FFFDF9]">
                  <td className="px-3 py-2.5">
                    <input
                      type="checkbox"
                      aria-label={`Select ${item.titleEn}`}
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleOne(item.id)}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#F3ECE0]">
                        {item.primaryImageUrl ? (
                          <Image
                            src={item.primaryImageUrl}
                            alt={item.titleEn}
                            fill
                            unoptimized
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#8A6520]/50">
                            <Gem className="h-4 w-4" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#141210]">{item.titleEn}</p>
                        <p className="text-[11px] text-[#6B6157]">{item.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-[#4A433D]">
                    {[item.materialName, item.categoryName].filter(Boolean).join(" · ")}
                  </td>
                  <td className="px-3 py-2.5">
                    <AdminStatusBadge tone={item.availabilityStatus}>
                      {AVAILABILITY_LABELS[item.availabilityStatus] ?? item.availabilityStatus}
                    </AdminStatusBadge>
                  </td>
                  <td className="px-3 py-2.5">
                    <AdminStatusBadge tone={item.isArchived ? "archived" : item.status}>
                      {item.isArchived
                        ? "Archived"
                        : item.status === "published"
                          ? "Live"
                          : "Draft"}
                    </AdminStatusBadge>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/en/preview/${item.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center rounded-lg border border-[#E8E1D5] px-2.5 text-[11px] font-medium text-[#141210] hover:bg-[#FAF7F0]"
                      >
                        Preview
                      </Link>
                      <Link
                        href={`/admin/products/${item.id}`}
                        className="inline-flex h-8 items-center rounded-lg bg-[#141210] px-2.5 text-[11px] font-medium text-[#FAF7F0]"
                      >
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Load More Pagination */}
      {hasMore && (
        <div className="flex justify-center pt-2">
          <Button
            type="button"
            variant="outlineDark"
            onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
            className="border-[#E8E1D5] bg-white px-6 text-xs font-medium text-[#141210] hover:border-[#C5A059]"
          >
            Load more ({filtered.length - visibleCount} remaining)
          </Button>
        </div>
      )}

      <AdminConfirmDialog
        open={Boolean(confirmItem)}
        title={
          confirmItem?.action === "restore"
            ? "Restore jewellery item?"
            : "Archive jewellery item?"
        }
        description={
          confirmItem?.action === "restore"
            ? `"${confirmItem.item.titleEn}" will return as a draft so you can review it before publishing again.`
            : `"${confirmItem?.item.titleEn}" will be hidden from your public website. You can restore it anytime from Archived.`
        }
        confirmLabel={confirmItem?.action === "restore" ? "Restore" : "Archive"}
        destructive={confirmItem?.action === "archive"}
        busy={busy}
        onConfirm={runConfirmedArchiveToggle}
        onCancel={() => setConfirmItem(null)}
      />
    </div>
  );
}
