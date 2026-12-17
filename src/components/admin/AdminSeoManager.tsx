"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import type { AdminSeoAuditSummary } from "@/server/repositories/admin-repository";
import {
  createSlugRedirectAction,
  deleteSlugRedirectAction,
} from "@/server/actions/cms-actions";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { Button } from "@/components/ui/button";

export function AdminSeoManager({
  audit,
  allowIndexing,
}: {
  audit: AdminSeoAuditSummary;
  allowIndexing: boolean;
}) {
  const router = useRouter();
  const [entityType, setEntityType] = useState<"product" | "category" | "collection">("product");
  const [oldSlug, setOldSlug] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const handleAddRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await createSlugRedirectAction({ entityType, oldSlug, newSlug });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setOldSlug("");
    setNewSlug("");
    setFeedback({ type: "success", message: "301/308 slug redirect rule saved." });
    router.refresh();
  };

  const handleDeleteRedirect = async (id: string) => {
    setBusy(true);
    setFeedback(null);
    const res = await deleteSlugRedirectAction(id);
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setFeedback({ type: "success", message: "Slug redirect removed." });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-sm font-semibold text-stone-900">Search Engine Indexing Guard</h2>
          <p className="mt-1 text-xs text-stone-600">
            Pre-production guard controlled via <code>NEXT_PUBLIC_ALLOW_INDEXING</code>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AdminStatusBadge tone={allowIndexing ? "verified" : "pending"}>
            {allowIndexing ? "Public Indexing Enabled" : "Pre-Production Noindex Active"}
          </AdminStatusBadge>
          <Link
            href="/sitemap.xml"
            target="_blank"
            className="text-xs font-medium text-stone-800 underline"
          >
            Inspect sitemap.xml
          </Link>
          <Link
            href="/robots.txt"
            target="_blank"
            className="text-xs font-medium text-stone-800 underline"
          >
            Inspect robots.txt
          </Link>
        </div>
      </div>

      {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-stone-600">Products Missing SEO Meta</p>
          <p className="mt-1.5 text-2xl font-semibold text-stone-900">
            {audit.missingProductSeo.length}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-stone-600">Categories Missing SEO Meta</p>
          <p className="mt-1.5 text-2xl font-semibold text-stone-900">
            {audit.missingCategorySeo.length}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-stone-600">Media Assets Missing Alt Text</p>
          <p className="mt-1.5 text-2xl font-semibold text-stone-900">
            {audit.missingMediaAlt.length}
          </p>
        </div>
      </div>

      {audit.missingProductSeo.length > 0 && (
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-stone-900">
            Products Needing SEO Title / Description
          </h2>
          <ul className="mt-3 space-y-2 text-xs">
            {audit.missingProductSeo.slice(0, 12).map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between border-b border-stone-100 pb-2"
              >
                <span>
                  <strong className="text-stone-900">{item.title}</strong> ({item.issue})
                </span>
                <Link
                  href={`/admin/products/${item.id}`}
                  className="font-medium text-stone-800 underline"
                >
                  Edit Product
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
        <h2 className="text-sm font-semibold text-stone-900">
          URL Slug Redirects ({audit.redirects.length})
        </h2>
        <form onSubmit={handleAddRedirect} className="grid gap-3 sm:grid-cols-4">
          <select
            value={entityType}
            onChange={(e) =>
              setEntityType(e.target.value as "product" | "category" | "collection")
            }
            className="h-9 rounded-md border border-stone-300 bg-white px-2.5 text-xs"
          >
            <option value="product">product</option>
            <option value="category">category</option>
            <option value="collection">collection</option>
          </select>
          <input
            required
            value={oldSlug}
            onChange={(e) => setOldSlug(e.target.value)}
            placeholder="old-slug"
            className="h-9 rounded-md border border-stone-300 px-3 text-xs"
          />
          <input
            required
            value={newSlug}
            onChange={(e) => setNewSlug(e.target.value)}
            placeholder="new-slug"
            className="h-9 rounded-md border border-stone-300 px-3 text-xs"
          />
          <Button
            type="submit"
            size="sm"
            disabled={busy}
            className="bg-stone-900 text-white hover:bg-stone-800"
          >
            Add Redirect
          </Button>
        </form>

        {audit.redirects.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2 pr-4 font-semibold">Type</th>
                  <th className="py-2 pr-4 font-semibold">Old Slug</th>
                  <th className="py-2 pr-4 font-semibold">New Slug</th>
                  <th className="py-2 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {audit.redirects.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2 pr-4 font-medium">{r.entityType}</td>
                    <td className="py-2 pr-4 text-stone-600">{r.oldSlug}</td>
                    <td className="py-2 pr-4 font-medium text-stone-900">{r.newSlug}</td>
                    <td className="py-2 text-right">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDeleteRedirect(r.id)}
                        aria-label={`Delete redirect ${r.oldSlug}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-stone-200 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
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

