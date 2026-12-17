const SENSITIVE_HEADER_KEYS = new Set([
  "authorization",
  "cookie",
  "set-cookie",
  "x-csrf-token",
  "x-supabase-auth",
  "x-api-key",
]);

function scrubSecretText(text: string): string {
  return text
    .replace(/postgres(?:ql)?:\/\/[^\s"']+/gi, "[REDACTED_DATABASE_URL]")
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED_TOKEN]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[REDACTED_EMAIL]")
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED_API_KEY]")
    .replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, "[REDACTED_PRIVATE_KEY]");
}

function scrubHeaders(headers: Record<string, unknown> | undefined): Record<string, string> | undefined {
  if (!headers) return undefined;
  const cleaned: Record<string, string> = {};
  for (const [k, v] of Object.entries(headers)) {
    const lower = k.toLowerCase();
    if (SENSITIVE_HEADER_KEYS.has(lower)) {
      cleaned[k] = "[REDACTED]";
    } else if (typeof v === "string") {
      cleaned[k] = scrubSecretText(v);
    }
  }
  return cleaned;
}

export interface MinimalSentryEvent {
  message?: string;
  user?: {
    id?: string;
    email?: string;
    username?: string;
    ip_address?: string;
  };
  request?: {
    url?: string;
    cookies?: Record<string, string>;
    headers?: Record<string, unknown>;
    data?: unknown;
  };
  extra?: Record<string, unknown>;
  [key: string]: unknown;
}

export function scrubSentryEvent<T extends MinimalSentryEvent>(event: T): T {
  const cloned = { ...event };

  if (typeof cloned.message === "string") {
    cloned.message = scrubSecretText(cloned.message);
  }

  if (cloned.user) {
    cloned.user = { id: cloned.user.id ? "[USER]" : undefined };
  }

  if (cloned.request) {
    const nextRequest = { ...cloned.request };
    if (nextRequest.cookies) {
      nextRequest.cookies = { redacted: "[REDACTED]" };
    }
    if (nextRequest.headers) {
      nextRequest.headers = scrubHeaders(nextRequest.headers);
    }
    if (typeof nextRequest.url === "string") {
      nextRequest.url = scrubSecretText(nextRequest.url);
    }
    cloned.request = nextRequest;
  }

  if (cloned.extra) {
    const cleanExtra: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(cloned.extra)) {
      const lower = k.toLowerCase();
      if (
        lower.includes("secret") ||
        lower.includes("token") ||
        lower.includes("password") ||
        lower.includes("key") ||
        lower.includes("cookie")
      ) {
        cleanExtra[k] = "[REDACTED]";
      } else if (typeof v === "string") {
        cleanExtra[k] = scrubSecretText(v);
      } else {
        cleanExtra[k] = v;
      }
    }
    cloned.extra = cleanExtra;
  }

  return cloned;
}
