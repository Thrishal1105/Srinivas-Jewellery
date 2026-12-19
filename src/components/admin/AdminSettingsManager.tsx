"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  AdminMediaItem,
  AdminSiteSettingsFull,
} from "@/server/repositories/admin-repository";
import { AdminAlertBanner } from "@/components/admin/AdminSharedUi";
import {
  MediaPickerModal,
  MediaPreviewThumb,
} from "@/components/admin/MediaPickerModal";
import { Button } from "@/components/ui/button";

export function AdminSettingsManager({
  settings,
  mediaLibrary,
}: {
  settings: AdminSiteSettingsFull;
  mediaLibrary: AdminMediaItem[];
}) {
  const router = useRouter();
  const [businessNameEn, setBusinessNameEn] = useState(settings.businessNameEn);
  const [businessNameTe, setBusinessNameTe] = useState(settings.businessNameTe ?? "");
  const [logoMediaId, setLogoMediaId] = useState<string | null>(settings.logoMediaId);
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber);
  const [phoneDisplay, setPhoneDisplay] = useState(settings.phoneDisplay ?? "");
  const [email, setEmail] = useState(settings.email ?? "");
  const [addressEn, setAddressEn] = useState(settings.addressEn ?? "");
  const [addressTe, setAddressTe] = useState(settings.addressTe ?? "");
  const [businessHoursEn, setBusinessHoursEn] = useState(settings.businessHoursEn ?? "");
  const [businessHoursTe, setBusinessHoursTe] = useState(settings.businessHoursTe ?? "");
  const [googleMapsLink, setGoogleMapsLink] = useState(settings.googleMapsLink ?? "");
  const [googleMapsEmbedUrl, setGoogleMapsEmbedUrl] = useState(settings.googleMapsEmbedUrl ?? "");
  const [googleBusinessProfileUrl, setGoogleBusinessProfileUrl] = useState(
    settings.googleBusinessProfileUrl ?? "",
  );
  const [instagram, setInstagram] = useState(settings.socialLinksJson.instagram ?? "");
  const [facebook, setFacebook] = useState(settings.socialLinksJson.facebook ?? "");
  const [youtube, setYoutube] = useState(settings.socialLinksJson.youtube ?? "");
  const [floatingWhatsappEnabled, setFloatingWhatsappEnabled] = useState(
    settings.floatingWhatsappEnabled,
  );
  const [metalRateBarEnabled, setMetalRateBarEnabled] = useState(settings.metalRateBarEnabled);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const logoAsset = mediaLibrary.find((m) => m.id === logoMediaId) ?? null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const socialLinksJson: Record<string, string> = {};
    if (instagram.trim()) socialLinksJson.instagram = instagram.trim();
    if (facebook.trim()) socialLinksJson.facebook = facebook.trim();
    if (youtube.trim()) socialLinksJson.youtube = youtube.trim();

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessNameEn,
          businessNameTe: businessNameTe.trim() || null,
          logoMediaId,
          whatsappNumber: whatsappNumber.trim(),
          phoneDisplay: phoneDisplay.trim() || null,
          email: email.trim() || null,
          addressEn: addressEn.trim() || null,
          addressTe: addressTe.trim() || null,
          businessHoursEn: businessHoursEn.trim() || null,
          businessHoursTe: businessHoursTe.trim() || null,
          googleMapsLink: googleMapsLink.trim() || null,
          googleMapsEmbedUrl: googleMapsEmbedUrl.trim() || null,
          googleBusinessProfileUrl: googleBusinessProfileUrl.trim() || null,
          socialLinksJson,
          floatingWhatsappEnabled,
          metalRateBarEnabled,
        }),
      });
      const json = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setFeedback({ type: "error", message: json.error?.message ?? "Failed to update settings." });
        return;
      }
      setFeedback({
        type: "success",
        message: "Business settings saved and storefront header/footer/contact revalidated.",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Network error while saving settings." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
        <h2 className="text-sm font-semibold text-stone-900">Business Identity & Logo</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Official Business Name (EN) *
            </label>
            <input
              required
              value={businessNameEn}
              onChange={(e) => setBusinessNameEn(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Business Name (Telugu)
            </label>
            <input
              value={businessNameTe}
              onChange={(e) => setBusinessNameTe(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-stone-200 bg-stone-50 p-3">
          <MediaPreviewThumb
            url={logoAsset?.secureUrl ?? settings.logoUrl}
            alt="Business Logo"
            resourceType="image"
            className="h-14 w-14"
          />
          <div className="flex-1 text-xs">
            <p className="font-medium text-stone-900">Brand Emblem / Logo Asset</p>
            <p className="text-[11px] text-stone-500">
              {logoAsset?.cloudinaryPublicId ?? "Using default brand asset"}
            </p>
          </div>
          <Button type="button" size="sm" variant="outlineDark" onClick={() => setPickerOpen(true)}>
            Select Logo
          </Button>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
        <h2 className="text-sm font-semibold text-stone-900">WhatsApp, Showroom Address & Maps</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-stone-700">
              WhatsApp Number (10–15 digits) *
            </label>
            <input
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="919603842224"
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Display Phone</label>
            <input
              value={phoneDisplay}
              onChange={(e) => setPhoneDisplay(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Contact Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-stone-700">Address (EN)</label>
            <textarea
              rows={2}
              value={addressEn}
              onChange={(e) => setAddressEn(e.target.value)}
              className="mt-1 w-full rounded-md border border-stone-300 p-2.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Address (TE)</label>
            <textarea
              rows={2}
              value={addressTe}
              onChange={(e) => setAddressTe(e.target.value)}
              className="mt-1 w-full rounded-md border border-stone-300 p-2.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Hours (EN)</label>
            <input
              value={businessHoursEn}
              onChange={(e) => setBusinessHoursEn(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Hours (TE)</label>
            <input
              value={businessHoursTe}
              onChange={(e) => setBusinessHoursTe(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Google Maps Directions Link
            </label>
            <input
              type="url"
              value={googleMapsLink}
              onChange={(e) => setGoogleMapsLink(e.target.value)}
              placeholder="https://maps.app.goo.gl/..."
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
            <p className="mt-1 text-[11px] text-stone-500">
              External directions URL used by &ldquo;Open in Google Maps&rdquo;.
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Google Maps Embed URL
            </label>
            <input
              type="text"
              value={googleMapsEmbedUrl}
              onChange={(e) => setGoogleMapsEmbedUrl(e.target.value)}
              placeholder="https://www.google.com/maps/embed?pb=... or paste <iframe>"
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
            <p className="mt-1 text-[11px] text-stone-500">
              Strict https://www.google.com/maps/embed URL for homepage &amp; contact map frame.
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Google Business Review Link
            </label>
            <input
              type="url"
              value={googleBusinessProfileUrl}
              onChange={(e) => setGoogleBusinessProfileUrl(e.target.value)}
              placeholder="https://g.page/r/.../review"
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
            <p className="mt-1 text-[11px] text-stone-500">
              Independent customer review URL linked from Reviews section.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
        <h2 className="text-sm font-semibold text-stone-900">Social Links & Storefront Toggles</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="url"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="Instagram URL"
            className="h-9 rounded-md border border-stone-300 px-3 text-xs"
          />
          <input
            type="url"
            value={facebook}
            onChange={(e) => setFacebook(e.target.value)}
            placeholder="Facebook URL"
            className="h-9 rounded-md border border-stone-300 px-3 text-xs"
          />
          <input
            type="url"
            value={youtube}
            onChange={(e) => setYoutube(e.target.value)}
            placeholder="YouTube URL"
            className="h-9 rounded-md border border-stone-300 px-3 text-xs"
          />
        </div>
        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800">
            <input
              type="checkbox"
              checked={metalRateBarEnabled}
              onChange={(e) => setMetalRateBarEnabled(e.target.checked)}
            />
            <span>Show Homepage Metal Rate Announcement Bar</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800">
            <input
              type="checkbox"
              checked={floatingWhatsappEnabled}
              onChange={(e) => setFloatingWhatsappEnabled(e.target.checked)}
            />
            <span>Show Floating WhatsApp Enquiry Button</span>
          </label>
        </div>
      </section>

      <div className="flex justify-end">
        <Button
          type="submit"
          size="sm"
          disabled={saving}
          className="bg-stone-900 text-white hover:bg-stone-800"
        >
          {saving ? "Saving Settings..." : "Save Business Settings"}
        </Button>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        title="Select Brand Logo Image"
        mediaLibrary={mediaLibrary}
        filterType="image"
        selectedIds={logoMediaId ? [logoMediaId] : []}
        onClose={() => setPickerOpen(false)}
        onSelect={(picked) => setLogoMediaId(picked[0]?.id ?? null)}
      />
    </form>
  );
}

