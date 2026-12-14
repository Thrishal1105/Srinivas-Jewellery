import { describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import teMessages from "@/messages/te.json";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "@/types/locale";
import { routing } from "@/i18n/routing";

vi.mock("next-intl/middleware", () => ({
  default: () => () => null,
}));

import { config as proxyConfig } from "@/proxy";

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

  it("excludes /admin and /api from the locale routing proxy matcher", () => {
    const matcherPattern = Array.isArray(proxyConfig.matcher)
      ? proxyConfig.matcher[0]
      : proxyConfig.matcher;
    expect(matcherPattern).toContain("admin");
    expect(matcherPattern).toContain("api");
  });

  it("keeps identical message keys between en.json and te.json", () => {
    const enKeys = collectLeafKeys(enMessages).sort();
    const teKeys = collectLeafKeys(teMessages).sort();
    expect(teKeys).toEqual(enKeys);
  });
});
