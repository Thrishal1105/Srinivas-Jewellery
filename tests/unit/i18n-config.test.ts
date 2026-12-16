import { describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import teMessages from "@/messages/te.json";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "@/types/locale";
import { routing } from "@/i18n/routing";

import { NextRequest } from "next/server";

const { mockIntlHandler } = vi.hoisted(() => ({
  mockIntlHandler: vi.fn(() => null),
}));
vi.mock("next-intl/middleware", () => ({
  default: () => mockIntlHandler,
}));

import { config as proxyConfig, proxy } from "@/proxy";

function collectLeafKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return collectLeafKeys(value as Record<string, unknown>, path);
    }
    return [path];
  });
}

describe("i18n configuration", () => {
  it("uses English as default locale and supports en and te", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(SUPPORTED_LOCALES).toEqual(["en", "te"]);
    expect(routing.defaultLocale).toBe("en");
    expect(routing.locales).toEqual(["en", "te"]);
    expect(routing.localePrefix).toBe("always");
    expect(routing.localeDetection).toBe(false);
  });

  it("excludes /api from proxy matcher and bypasses next-intl locale rewriting for /admin", async () => {
    const matcherPattern = Array.isArray(proxyConfig.matcher)
      ? proxyConfig.matcher[0]
      : proxyConfig.matcher;
    expect(matcherPattern).toContain("api");

    mockIntlHandler.mockClear();
    const res = await proxy(new NextRequest("http://localhost:3000/admin"));
    expect(mockIntlHandler).not.toHaveBeenCalled();
    expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
  });

  it("keeps identical message keys between en.json and te.json", () => {
    const enKeys = collectLeafKeys(enMessages).sort();
    const teKeys = collectLeafKeys(teMessages).sort();
    expect(teKeys).toEqual(enKeys);
  });
});
