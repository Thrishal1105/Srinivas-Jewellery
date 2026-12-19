import { describe, expect, it } from "vitest";
import { adminSettingsPatchSchema } from "@/lib/validation/admin";
import {
  extractIframeSrcAttribute,
  isSafeHttpsUrl,
  sanitizeGoogleMapsEmbedUrl,
} from "@/lib/validation/maps";

describe("Google Maps Embed Sanitization & Admin Settings Isolation", () => {
  it("extracts valid HTTPS embed URLs from full iframe snippets and strips surrounding markup", () => {
    const snippet =
      '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3828.17!2d78.06!3d16.36!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy"></iframe>';
    expect(extractIframeSrcAttribute(snippet)).toBe(
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3828.17!2d78.06!3d16.36!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1",
    );
    expect(sanitizeGoogleMapsEmbedUrl(snippet)).toBe(
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3828.17!2d78.06!3d16.36!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1",
    );
  });

  it("rejects malformed embed strings with trailing HTML attributes, non-HTTPS protocols, or unauthorized hosts", () => {
    expect(
      sanitizeGoogleMapsEmbedUrl(
        'https://www.google.com/maps/embed?pb=123" width="600" height="450',
      ),
    ).toBeNull();
    expect(
      sanitizeGoogleMapsEmbedUrl("http://www.google.com/maps/embed?pb=123"),
    ).toBeNull();
    expect(
      sanitizeGoogleMapsEmbedUrl("https://evil.example/maps/embed?pb=123"),
    ).toBeNull();
    expect(
      sanitizeGoogleMapsEmbedUrl("https://www.google.com.evil.example/maps/embed?pb=123"),
    ).toBeNull();
    expect(
      sanitizeGoogleMapsEmbedUrl("https://www.google.com/search?q=wanaparthy"),
    ).toBeNull();
    expect(isSafeHttpsUrl("http://maps.app.goo.gl/abc")).toBe(false);
    expect(isSafeHttpsUrl("https://maps.app.goo.gl/abc")).toBe(true);
  });

  it("keeps directions link, embed URL, and review link independent in adminSettingsPatchSchema", () => {
    const parsed = adminSettingsPatchSchema.parse({
      googleMapsLink: "https://maps.app.goo.gl/Ahz5TTL2PusHynRV9",
      googleMapsEmbedUrl:
        '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3828!2d78!3d16" width="600"></iframe>',
      googleBusinessProfileUrl: "https://g.page/r/Cc91j1D7-0hYEBM/review",
    });

    expect(parsed.googleMapsLink).toBe("https://maps.app.goo.gl/Ahz5TTL2PusHynRV9");
    expect(parsed.googleMapsEmbedUrl).toBe(
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3828!2d78!3d16",
    );
    expect(parsed.googleBusinessProfileUrl).toBe(
      "https://g.page/r/Cc91j1D7-0hYEBM/review",
    );

    const invalid = adminSettingsPatchSchema.safeParse({
      googleMapsEmbedUrl: "https://untrusted.example/maps/embed?pb=1",
    });
    expect(invalid.success).toBe(false);
  });
});
