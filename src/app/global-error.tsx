"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SENTRY_DSN?.trim()) return;
    void import("@sentry/nextjs").then((Sentry) => {
      Sentry.captureException(error);
    });
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#FAF7F0] px-6 text-[#141210]">
        <div className="max-w-md rounded-2xl border border-[#C5A059]/40 bg-white p-8 text-center shadow-lg">
          <p className="text-xs font-semibold tracking-widest text-[#722F37] uppercase">
            Srinivas Jewellery &amp; Works
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-[#141210]">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm text-[#4A433D]">
            An unexpected error occurred while displaying this page. Please refresh or try again.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-[#141210] px-5 text-xs font-semibold text-[#FAF7F0] hover:bg-[#722F37]"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
