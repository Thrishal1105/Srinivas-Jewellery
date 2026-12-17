"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Script from "next/script";
import { usePathname } from "@/i18n/navigation";
import { trackGaEvent } from "@/lib/analytics/ga4-events";
import type { AppLocale } from "@/types/locale";

const CONSENT_STORAGE_KEY = "sjw_analytics_consent_v1";

function subscribeNoop() {
  return () => {};
}

function readStoredConsent(): "granted" | "denied" | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return val === "granted" || val === "denied" ? val : null;
  } catch {
    return null;
  }
}

export function GoogleAnalyticsTracker({ locale }: { locale: AppLocale }) {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const pathname = usePathname();

  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const storedConsent = useSyncExternalStore(
    subscribeNoop,
    readStoredConsent,
    () => null,
  );
  const [overrideConsent, setOverrideConsent] = useState<"granted" | "denied" | null>(null);
  const consent = overrideConsent ?? storedConsent;

  useEffect(() => {
    if (!measurementId || consent !== "granted") return;
    trackGaEvent("page_view", {
      page_path: pathname || "/",
      locale,
    });
  }, [measurementId, consent, pathname, locale]);

  if (!measurementId) {
    return null;
  }

  const updateConsent = (choice: "granted" | "denied") => {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage failure
    }
    setOverrideConsent(choice);
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: choice,
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
  };

  return (
    <>
      <Script
        id="ga4-gtag-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('consent', 'default', {
              analytics_storage: '${consent === "granted" ? "granted" : "denied"}',
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              wait_for_update: 500
            });
            gtag('js', new Date());
            gtag('config', '${measurementId}', { send_page_view: false, anonymize_ip: true });
          `,
        }}
      />
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
        strategy="afterInteractive"
      />

      {hydrated && consent === null && (
        <aside
          aria-label="Privacy preference"
          className="fixed bottom-4 left-4 z-40 max-w-xs rounded-xl border border-[#C5A059]/40 bg-[#141210]/95 p-3.5 text-xs text-[#FAF7F0] shadow-xl backdrop-blur-md"
        >
          <p className="leading-relaxed text-[#FAF7F0]/90">
            {locale === "te"
              ? "సందర్శకుల విశ్లేషణ కోసం మేము గోప్యతా అనుకూల కుకీలను మాత్రమే ఉపయోగిస్తాము."
              : "We use privacy-safe analytics to improve showcase discovery. Zero ads or pricing tracking."}
          </p>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              onClick={() => updateConsent("granted")}
              className="rounded-md bg-[#C5A059] px-3 py-1.5 text-[11px] font-semibold text-[#141210] hover:bg-[#d8b878]"
            >
              {locale === "te" ? "అంగీకరించు" : "Accept"}
            </button>
            <button
              type="button"
              onClick={() => updateConsent("denied")}
              className="rounded-md border border-[#FAF7F0]/30 px-3 py-1.5 text-[11px] font-medium text-[#FAF7F0] hover:bg-white/10"
            >
              {locale === "te" ? "తిరస్కరించు" : "Decline"}
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
