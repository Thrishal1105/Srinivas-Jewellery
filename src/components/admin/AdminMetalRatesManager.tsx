"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { Button } from "@/components/ui/button";

interface MetalRateHistoryItem {
  id: string;
  metalType: "gold_22k" | "gold_24k" | "silver";
  rateInr: number;
  unit: string;
  recordedAt: string;
  notes: string | null;
  updatedByName: string;
}

const LABELS: Record<"gold_22k" | "gold_24k" | "silver", string> = {
  gold_22k: "22K (916) Gold",
  gold_24k: "24K Gold",
  silver: "Silver",
};

export function AdminMetalRatesManager({ rates }: { rates: MetalRateHistoryItem[] }) {
  const router = useRouter();
  const [metalType, setMetalType] = useState<"gold_22k" | "gold_24k" | "silver">("gold_22k");
  const [rateInr, setRateInr] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const latestByType = new Map<string, MetalRateHistoryItem>();
  for (const r of rates) {
    if (!latestByType.has(r.metalType)) latestByType.set(r.metalType, r);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const num = Number(rateInr);
    if (!Number.isFinite(num) || num <= 0) {
      setFeedback({ type: "error", message: "Rate in INR must be a positive number greater than 0." });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/metal-rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metalType,
          rateInr: num,
          unit: "per_gram",
          notes: notes.trim() || null,
        }),
      });
      const json = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setFeedback({ type: "error", message: json.error?.message ?? "Failed to record rate." });
        return;
      }
      setRateInr("");
      setNotes("");
      setFeedback({
        type: "success",
        message: `${LABELS[metalType]} updated to ₹${num.toLocaleString("en-IN")} / gram and homepage bar revalidated.`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Network error while saving metal rate." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminAlertBanner
        type="info"
        title="Homepage Announcement Bar Rule"
        message="Manual metal rates are rendered publicly ONLY inside the homepage announcement bar with timestamp. Product listings and details never display prices."
      />

      {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

      <div className="grid gap-4 sm:grid-cols-3">
        {(["gold_22k", "gold_24k", "silver"] as const).map((type) => {
          const item = latestByType.get(type);
          return (
            <div key={type} className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-stone-600">{LABELS[type]}</p>
              <p className="mt-1.5 text-xl font-semibold text-stone-900">
                {item ? `₹${item.rateInr.toLocaleString("en-IN")} / g` : "Not set"}
              </p>
              {item && (
                <p className="mt-1 text-[11px] text-stone-500">
                  {new Date(item.recordedAt).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}{" "}
                  IST
                </p>
              )}
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
      >
        <h2 className="text-sm font-semibold text-stone-900">Record New Metal Rate</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="rate-metal-type" className="block text-xs font-medium text-stone-700">
              Metal Type *
            </label>
            <select
              id="rate-metal-type"
              value={metalType}
              onChange={(e) => setMetalType(e.target.value as "gold_22k" | "gold_24k" | "silver")}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 bg-white px-2.5 text-xs"
            >
              <option value="gold_22k">22K (916) Gold (per gram)</option>
              <option value="gold_24k">24K Gold (per gram)</option>
              <option value="silver">Silver (per gram)</option>
            </select>
          </div>
          <div>
            <label htmlFor="rate-inr-input" className="block text-xs font-medium text-stone-700">
              Rate (INR / gram) *
            </label>
            <input
              id="rate-inr-input"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={rateInr}
              onChange={(e) => setRateInr(e.target.value)}
              placeholder="e.g. 7280"
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label htmlFor="rate-notes-input" className="block text-xs font-medium text-stone-700">
              Internal Note (Private)
            </label>
            <input
              id="rate-notes-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Morning Wanaparthy market rate"
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={saving}
            className="bg-stone-900 text-white hover:bg-stone-800"
          >
            {saving ? "Publishing Rate..." : "Update Metal Rate"}
          </Button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-xs">
        <div className="border-b border-stone-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-stone-900">Historical Rate Audit Log</h2>
        </div>
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50 text-stone-600">
              <th className="px-4 py-2.5 font-semibold">Metal</th>
              <th className="py-2.5 pr-4 font-semibold">Rate (INR)</th>
              <th className="py-2.5 pr-4 font-semibold">Recorded At (IST)</th>
              <th className="py-2.5 pr-4 font-semibold">Updated By</th>
              <th className="px-4 py-2.5 font-semibold">Internal Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rates.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2.5 font-medium text-stone-900">
                  <AdminStatusBadge tone="neutral">{LABELS[r.metalType]}</AdminStatusBadge>
                </td>
                <td className="py-2.5 pr-4 font-semibold text-stone-900">
                  ₹{r.rateInr.toLocaleString("en-IN")} / g
                </td>
                <td className="py-2.5 pr-4 text-stone-600">
                  {new Date(r.recordedAt).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </td>
                <td className="py-2.5 pr-4 text-stone-700">{r.updatedByName}</td>
                <td className="px-4 py-2.5 text-stone-500">{r.notes || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

