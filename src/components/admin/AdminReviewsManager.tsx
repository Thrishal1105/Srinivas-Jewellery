"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AdminReviewItem } from "@/server/repositories/admin-repository";
import { saveReviewAction } from "@/server/actions/cms-actions";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { Button } from "@/components/ui/button";

export function AdminReviewsManager({
  reviews,
  googleBusinessProfileUrl,
}: {
  reviews: AdminReviewItem[];
  googleBusinessProfileUrl: string | null;
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string>("new");
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewTextEn, setReviewTextEn] = useState("");
  const [reviewTextTe, setReviewTextTe] = useState("");
  const [source, setSource] = useState("Google Review");
  const [reviewedAt, setReviewedAt] = useState("");
  const [displayOrder, setDisplayOrder] = useState(reviews.length + 1);
  const [permissionVerified, setPermissionVerified] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const loadItem = (item: AdminReviewItem | null) => {
    setFeedback(null);
    if (!item) {
      setSelectedId("new");
      setCustomerName("");
      setRating(5);
      setReviewTextEn("");
      setReviewTextTe("");
      setSource("Google Review");
      setReviewedAt("");
      setDisplayOrder(reviews.length + 1);
      setPermissionVerified(false);
      setIsApproved(false);
      return;
    }
    setSelectedId(item.id);
    setCustomerName(item.customerName);
    setRating(item.rating);
    setReviewTextEn(item.reviewTextEn);
    setReviewTextTe(item.reviewTextTe ?? "");
    setSource(item.source);
    setReviewedAt(item.reviewedAt ?? "");
    setDisplayOrder(item.displayOrder);
    setPermissionVerified(item.permissionVerified);
    setIsApproved(item.isApproved);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await saveReviewAction({
      id: selectedId === "new" ? undefined : selectedId,
      customerName,
      rating: Number(rating),
      reviewTextEn,
      reviewTextTe: reviewTextTe || null,
      source,
      permissionVerified,
      isApproved,
      reviewedAt: reviewedAt || null,
      displayOrder: Number(displayOrder),
    });
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setFeedback({ type: "success", message: "Customer review saved." });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <AdminAlertBanner
        type="info"
        title="Genuine Customer Reviews Policy"
        message="Only genuine, permission-verified reviews may be published. Google Review link configuration is managed inside Business Settings."
        actionHref="/admin/settings"
        actionLabel={googleBusinessProfileUrl ? "Update Google Review Link" : "Set Google Review Link"}
      />

      {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-900">Reviews ({reviews.length})</h2>
            <Button type="button" size="sm" variant="outlineDark" onClick={() => loadItem(null)}>
              + Add Review
            </Button>
          </div>
          <div className="space-y-2">
            {reviews.map((rev) => (
              <button
                key={rev.id}
                type="button"
                onClick={() => loadItem(rev)}
                className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
                  selectedId === rev.id
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 hover:bg-stone-50"
                }`}
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate font-semibold">{rev.customerName}</p>
                  <p className="truncate text-[11px] opacity-75">
                    {rev.rating}★ • {rev.source}
                  </p>
                </div>
                <AdminStatusBadge
                  tone={rev.isApproved && rev.permissionVerified ? "verified" : "pending"}
                >
                  {rev.isApproved ? "Published" : "Hidden"}
                </AdminStatusBadge>
              </button>
            ))}
          </div>
          {googleBusinessProfileUrl && (
            <Link
              href={googleBusinessProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block pt-2 text-[11px] font-medium text-stone-700 underline"
            >
              Open configured Google Business Review Link
            </Link>
          )}
        </div>

        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-2"
        >
          <h2 className="text-sm font-semibold text-stone-900">
            {selectedId === "new" ? "Add Customer Review" : `Edit Review: ${customerName}`}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-stone-700">Customer Name *</label>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">Rating (1–5) *</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-md border border-stone-300 bg-white px-2.5 text-xs"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">Source *</label>
              <input
                required
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Google Review / In-Store Feedback"
                className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700">Reviewed Date</label>
                <input
                  type="date"
                  value={reviewedAt}
                  onChange={(e) => setReviewedAt(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-stone-300 px-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700">Order</label>
                <input
                  type="number"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-md border border-stone-300 px-2.5 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-stone-700">Review Text (EN) *</label>
              <textarea
                required
                rows={4}
                value={reviewTextEn}
                onChange={(e) => setReviewTextEn(e.target.value)}
                className="mt-1 w-full rounded-md border border-stone-300 p-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">Review Text (TE)</label>
              <textarea
                rows={4}
                value={reviewTextTe}
                onChange={(e) => setReviewTextTe(e.target.value)}
                className="mt-1 w-full rounded-md border border-stone-300 p-2.5 text-xs"
              />
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-stone-200 bg-stone-50 p-3">
            <label className="flex items-center gap-2 text-xs font-medium text-stone-800">
              <input
                type="checkbox"
                checked={permissionVerified}
                onChange={(e) => setPermissionVerified(e.target.checked)}
              />
              <span>I verify this review is genuine and published with customer permission.</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-stone-800">
              <input
                type="checkbox"
                checked={isApproved}
                onChange={(e) => setIsApproved(e.target.checked)}
              />
              <span>Approve & display on homepage</span>
            </label>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={saving}
              className="bg-stone-900 text-white hover:bg-stone-800"
            >
              {saving ? "Saving..." : "Save Review"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

