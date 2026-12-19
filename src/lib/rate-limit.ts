interface WindowEntry {
  timestamps: number[];
}

const buckets = new Map<string, WindowEntry>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkSlidingWindowRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}): RateLimitResult {
  const now = Date.now();
  const cutoff = now - params.windowMs;
  const entry = buckets.get(params.key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

  if (entry.timestamps.length >= params.limit) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + params.windowMs - now) / 1000),
    );
    buckets.set(params.key, entry);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  entry.timestamps.push(now);
  buckets.set(params.key, entry);
  return {
    allowed: true,
    remaining: Math.max(0, params.limit - entry.timestamps.length),
    retryAfterSeconds: 0,
  };
}

/**
 * Distributed sliding-window rate limiter backed by Upstash Redis REST pipeline when
 * UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set; falls back cleanly to
 * in-memory sliding-window buckets in local development/CI or on transient REST error.
 */
export async function checkDistributedRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}): Promise<RateLimitResult> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!redisUrl || !redisToken) {
    return checkSlidingWindowRateLimit(params);
  }

  const now = Date.now();
  const cutoff = now - params.windowMs;
  const member = `${now}-${Math.random().toString(36).slice(2, 10)}`;
  const redisKey = `sjw:rl:${params.key}`;

  try {
    const res = await fetch(`${redisUrl.replace(/\/+$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redisToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["ZREMRANGEBYSCORE", redisKey, 0, cutoff],
        ["ZCARD", redisKey],
        ["ZADD", redisKey, now, member],
        ["PEXPIRE", redisKey, params.windowMs],
      ]),
      signal: AbortSignal.timeout(1500),
    });

    if (!res.ok) {
      return checkSlidingWindowRateLimit(params);
    }

    const results = (await res.json()) as Array<{ result?: number }>;
    const currentCount = Number(results?.[1]?.result ?? 0);
    if (currentCount >= params.limit) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil(params.windowMs / 1000)),
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, params.limit - currentCount - 1),
      retryAfterSeconds: 0,
    };
  } catch {
    return checkSlidingWindowRateLimit(params);
  }
}

export function getClientIpFromRequest(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}
