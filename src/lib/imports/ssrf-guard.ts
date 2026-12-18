import "server-only";
import dns from "node:dns/promises";
import https from "node:https";
import net from "node:net";
import { parse as parseHtml } from "node-html-parser";

const DEFAULT_MAX_BYTES = 5 * 1024 * 1024;
const DEFAULT_TIMEOUT_MS = 10_000;
const DEFAULT_MAX_REDIRECTS = 2;

export function parseAllowedImporterDomains(raw = process.env.AUTHORIZED_IMPORTER_ALLOWLIST): Set<string> {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter((entry) => entry.length > 0 && !entry.includes("/") && !entry.includes("*")),
  );
}

function ipv4ToUint32(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    const octet = Number(part);
    if (!Number.isInteger(octet) || octet < 0 || octet > 255) return null;
    value = (value << 8) | octet;
  }
  return value >>> 0;
}

function inCidr4(ipNum: number, base: string, maskBits: number): boolean {
  const baseNum = ipv4ToUint32(base);
  if (baseNum === null) return false;
  const mask = maskBits === 0 ? 0 : (~0 << (32 - maskBits)) >>> 0;
  return (ipNum & mask) === (baseNum & mask);
}

export function isDisallowedIpAddress(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase();
  const family = net.isIP(ip);
  if (family === 0) return true;

  if (family === 4) {
    const num = ipv4ToUint32(ip);
    if (num === null) return true;
    return (
      inCidr4(num, "0.0.0.0", 8) ||
      inCidr4(num, "10.0.0.0", 8) ||
      inCidr4(num, "100.64.0.0", 10) ||
      inCidr4(num, "127.0.0.0", 8) ||
      inCidr4(num, "169.254.0.0", 16) ||
      inCidr4(num, "172.16.0.0", 12) ||
      inCidr4(num, "192.0.0.0", 24) ||
      inCidr4(num, "192.0.2.0", 24) ||
      inCidr4(num, "192.168.0.0", 16) ||
      inCidr4(num, "198.18.0.0", 15) ||
      inCidr4(num, "198.51.100.0", 24) ||
      inCidr4(num, "203.0.113.0", 24) ||
      inCidr4(num, "224.0.0.0", 4) ||
      inCidr4(num, "240.0.0.0", 4)
    );
  }

  // IPv6 private, loopback, link-local, multicast, or IPv4-mapped ranges
  const normalized = ip.split("%")[0] ?? ip;
  if (normalized === "::" || normalized === "::1") return true;
  if (normalized.startsWith("::ffff:")) {
    const mappedV4 = normalized.slice("::ffff:".length);
    if (net.isIP(mappedV4) === 4) {
      return isDisallowedIpAddress(mappedV4);
    }
    return true;
  }
  const firstHextet = parseInt(normalized.split(":")[0] || "0", 16);
  if ((firstHextet & 0xfe00) === 0xfc00) return true; // fc00::/7 Unique Local
  if ((firstHextet & 0xffc0) === 0xfe80) return true; // fe80::/10 Link-Local
  if ((firstHextet & 0xff00) === 0xff00) return true; // ff00::/8 Multicast
  return false;
}

export async function validateSafeExternalUrl(
  rawUrl: string,
  options?: {
    allowlistOverride?: string[];
    resolveHost?: (hostname: string) => Promise<Array<{ address: string }>>;
  },
): Promise<
  | { ok: true; url: URL; hostname: string; resolvedIp: string }
  | { ok: false; code: string; message: string }
> {
  const allowlist = options?.allowlistOverride
    ? new Set(options.allowlistOverride.map((d) => d.trim().toLowerCase()).filter(Boolean))
    : parseAllowedImporterDomains();

  if (allowlist.size === 0) {
    return {
      ok: false,
      code: "IMPORTER_ALLOWLIST_EMPTY",
      message:
        "No authorized source domains are configured in AUTHORIZED_IMPORTER_ALLOWLIST. Set approved domains before importing external URLs.",
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return {
      ok: false,
      code: "INVALID_URL",
      message: "Enter a valid HTTPS URL.",
    };
  }

  if (parsed.protocol !== "https:") {
    return {
      ok: false,
      code: "DISALLOWED_PROTOCOL",
      message: "Only HTTPS URLs are permitted for external imports.",
    };
  }

  if (parsed.username || parsed.password) {
    return {
      ok: false,
      code: "DISALLOWED_CREDENTIALS_IN_URL",
      message: "Embedded credentials inside external URLs are forbidden.",
    };
  }

  if (parsed.port && parsed.port !== "443") {
    return {
      ok: false,
      code: "DISALLOWED_PORT",
      message: "Custom network ports are forbidden; only standard HTTPS port 443 is permitted.",
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (net.isIP(hostname) !== 0 || hostname === "localhost" || hostname.endsWith(".local") || hostname.endsWith(".internal")) {
    return {
      ok: false,
      code: "SSRF_DISALLOWED_HOST",
      message: "Direct IP addresses, localhost, and internal hostnames are blocked.",
    };
  }

  if (!allowlist.has(hostname)) {
    return {
      ok: false,
      code: "DOMAIN_NOT_ALLOWLISTED",
      message: `Domain "${hostname}" is not in AUTHORIZED_IMPORTER_ALLOWLIST.`,
    };
  }

  const resolve = options?.resolveHost ?? ((host: string) => dns.lookup(host, { all: true }));
  let records: Array<{ address: string }>;
  try {
    records = await resolve(hostname);
  } catch {
    return {
      ok: false,
      code: "DNS_RESOLUTION_FAILED",
      message: `Unable to resolve DNS for "${hostname}".`,
    };
  }

  if (records.length === 0) {
    return {
      ok: false,
      code: "DNS_EMPTY",
      message: `No public DNS records returned for "${hostname}".`,
    };
  }

  for (const record of records) {
    if (isDisallowedIpAddress(record.address)) {
      return {
        ok: false,
        code: "SSRF_PRIVATE_IP_BLOCKED",
        message: "Resolved IP address falls within a blocked private, loopback, or metadata range.",
      };
    }
  }

  return { ok: true, url: parsed, hostname, resolvedIp: records[0]!.address };
}

function pinnedHttpsGet(
  targetUrl: URL,
  pinnedIp: string,
  timeoutMs: number,
  maxBytes: number,
): Promise<{ status: number; location?: string; contentType: string; bodyText: string }> {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        host: pinnedIp,
        port: 443,
        path: `${targetUrl.pathname}${targetUrl.search}`,
        method: "GET",
        servername: targetUrl.hostname,
        family: net.isIP(pinnedIp) === 6 ? 6 : 4,
        timeout: timeoutMs,
        headers: {
          Host: targetUrl.host,
          "User-Agent": "SrinivasJewelleryAuthorizedImporter/1.0",
          Accept: "text/html,application/json,text/csv;q=0.9",
        },
      },
      (res) => {
        const status = res.statusCode ?? 500;
        const location = typeof res.headers.location === "string" ? res.headers.location : undefined;
        const contentType =
          typeof res.headers["content-type"] === "string"
            ? res.headers["content-type"]
            : "text/plain";
        const contentLength = Number(res.headers["content-length"] ?? "0");
        if (contentLength > maxBytes) {
          res.destroy();
          reject(new Error("RESPONSE_TOO_LARGE: Remote payload exceeds 5MB safety limit."));
          return;
        }

        const chunks: Buffer[] = [];
        let total = 0;
        res.on("data", (chunk: Buffer) => {
          total += chunk.byteLength;
          if (total > maxBytes) {
            res.destroy();
            reject(
              new Error("RESPONSE_TOO_LARGE: Remote payload exceeded 5MB limit during streaming."),
            );
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", () => {
          resolve({
            status,
            location,
            contentType,
            bodyText: Buffer.concat(chunks).toString("utf-8"),
          });
        });
        res.on("error", reject);
      },
    );

    req.on("timeout", () => {
      req.destroy(new Error("TIMEOUT: External import request timed out."));
    });
    req.on("error", reject);
    req.end();
  });
}

export async function safeFetchAllowlistedResource(
  rawUrl: string,
  options?: {
    allowlistOverride?: string[];
    resolveHost?: (hostname: string) => Promise<Array<{ address: string }>>;
    maxBytes?: number;
    timeoutMs?: number;
    maxRedirects?: number;
    fetchImpl?: typeof fetch;
  },
): Promise<{ finalUrl: string; contentType: string; bodyText: string }> {
  const maxBytes = options?.maxBytes ?? DEFAULT_MAX_BYTES;
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxRedirects = options?.maxRedirects ?? DEFAULT_MAX_REDIRECTS;
  const fetchFn = options?.fetchImpl ?? fetch;

  let currentUrl = rawUrl;

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const check = await validateSafeExternalUrl(currentUrl, {
      allowlistOverride: options?.allowlistOverride,
      resolveHost: options?.resolveHost,
    });
    if (!check.ok) {
      throw new Error(`${check.code}: ${check.message}`);
    }

    if (!options?.fetchImpl) {
      const pinnedRes = await pinnedHttpsGet(
        check.url,
        check.resolvedIp,
        timeoutMs,
        maxBytes,
      );
      if (pinnedRes.status >= 300 && pinnedRes.status < 400) {
        if (!pinnedRes.location) {
          throw new Error(
            "REDIRECT_MISSING_LOCATION: Upstream redirect did not specify a destination.",
          );
        }
        if (hop === maxRedirects) {
          throw new Error(
            "REDIRECT_LIMIT_EXCEEDED: Exceeded maximum redirect hops for external import.",
          );
        }
        currentUrl = new URL(pinnedRes.location, check.url).toString();
        continue;
      }
      if (pinnedRes.status < 200 || pinnedRes.status >= 300) {
        throw new Error(
          `UPSTREAM_HTTP_${pinnedRes.status}: Authorized source returned HTTP ${pinnedRes.status}.`,
        );
      }
      return {
        finalUrl: check.url.toString(),
        contentType: pinnedRes.contentType,
        bodyText: pinnedRes.bodyText,
      };
    }

    const res = await fetchFn(check.url.toString(), {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        "User-Agent": "SrinivasJewelleryAuthorizedImporter/1.0",
        Accept: "text/html,application/json,text/csv;q=0.9",
      },
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) {
        throw new Error("REDIRECT_MISSING_LOCATION: Upstream redirect did not specify a destination.");
      }
      if (hop === maxRedirects) {
        throw new Error("REDIRECT_LIMIT_EXCEEDED: Exceeded maximum redirect hops for external import.");
      }
      currentUrl = new URL(location, check.url).toString();
      continue;
    }

    if (!res.ok) {
      throw new Error(`UPSTREAM_HTTP_${res.status}: Authorized source returned HTTP ${res.status}.`);
    }

    const contentLength = Number(res.headers.get("content-length") ?? "0");
    if (contentLength > maxBytes) {
      throw new Error("RESPONSE_TOO_LARGE: Remote payload exceeds 5MB safety limit.");
    }

    const reader = res.body?.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          total += value.byteLength;
          if (total > maxBytes) {
            await reader.cancel();
            throw new Error("RESPONSE_TOO_LARGE: Remote payload exceeded 5MB limit during streaming.");
          }
          chunks.push(value);
        }
      }
    }

    const merged = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }

    return {
      finalUrl: check.url.toString(),
      contentType: res.headers.get("content-type") ?? "text/plain",
      bodyText: new TextDecoder("utf-8").decode(merged),
    };
  }

  throw new Error("REDIRECT_LIMIT_EXCEEDED: Redirect loop blocked.");
}

export interface ParsedExternalProductCandidate {
  sku?: string;
  slug?: string;
  title_en?: string;
  description_en?: string;
  material_slug?: string;
  category_slug?: string;
  purity_code?: string;
  source_reference: string;
}

export function extractAuthorizedProductsFromHtml(
  html: string,
  sourceUrl: string,
): ParsedExternalProductCandidate[] {
  const root = parseHtml(html);
  const results: ParsedExternalProductCandidate[] = [];

  for (const script of root.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const parsed = JSON.parse(script.textContent) as unknown;
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (!item || typeof item !== "object") continue;
        const obj = item as Record<string, unknown>;
        if (obj["@type"] !== "Product") continue;
        // Explicitly ignore offers/price/priceCurrency to preserve price-free policy
        const name = typeof obj.name === "string" ? obj.name.trim() : "";
        const sku = typeof obj.sku === "string" ? obj.sku.trim() : undefined;
        const description =
          typeof obj.description === "string" ? obj.description.trim() : undefined;
        const material =
          typeof obj.material === "string" ? obj.material.trim().toLowerCase() : undefined;
        const category =
          typeof obj.category === "string" ? obj.category.trim().toLowerCase() : undefined;
        if (name) {
          results.push({
            sku,
            title_en: name,
            description_en: description,
            material_slug: material,
            category_slug: category,
            source_reference: sourceUrl,
          });
        }
      }
    } catch {
      // Ignore malformed JSON-LD script blocks
    }
  }

  if (results.length === 0) {
    const ogTitle =
      root.querySelector('meta[property="og:title"]')?.getAttribute("content")?.trim() ??
      root.querySelector("h1")?.textContent.trim();
    const ogDesc =
      root.querySelector('meta[property="og:description"]')?.getAttribute("content")?.trim() ??
      root.querySelector('meta[name="description"]')?.getAttribute("content")?.trim();
    if (ogTitle) {
      results.push({
        title_en: ogTitle,
        description_en: ogDesc || undefined,
        source_reference: sourceUrl,
      });
    }
  }

  return results;
}
