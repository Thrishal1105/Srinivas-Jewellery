import * as Sentry from "@sentry/nextjs";
import { scrubSentryEvent, type MinimalSentryEvent } from "@/lib/monitoring/sentry-scrub";

const dsn = (process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN)?.trim();

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV ?? "development",
    tracesSampleRate: 0.1,
    beforeSend(event) {
      return scrubSentryEvent(event as unknown as MinimalSentryEvent) as unknown as typeof event;
    },
  });
}
