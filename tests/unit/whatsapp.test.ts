import { describe, expect, it } from "vitest";
import {
  buildCustomRepairWhatsAppUrl,
  buildGeneralWhatsAppUrl,
  buildProductWhatsAppUrl,
  normalizeWhatsAppNumber,
} from "@/lib/whatsapp";

describe("WhatsApp URL builders", () => {
  it("normalizes 10-digit Indian numbers to 91 prefix", () => {
    expect(normalizeWhatsAppNumber("9603842224")).toBe("919603842224");
    expect(normalizeWhatsAppNumber("+91 96038-42224")).toBe("919603842224");
  });

  it("encodes product title, SKU, and URL in individual enquiry link", () => {
    const url = buildProductWhatsAppUrl({
      whatsappNumber: "919603842224",
      productTitle: "Lakshmi Temple Nakshi Gold Haram",
      sku: "SJW-GLD-001",
      productUrl: "https://example.com/en/product/lakshmi-temple-gold-haram",
    });

    expect(url.startsWith("https://wa.me/919603842224?text=")).toBe(true);
    const decoded = decodeURIComponent(url.split("?text=")[1] ?? "");
    expect(decoded).toContain("Product: Lakshmi Temple Nakshi Gold Haram");
    expect(decoded).toContain("SKU: SJW-GLD-001");
    expect(decoded).toContain("Product Link: https://example.com/en/product/lakshmi-temple-gold-haram");
  });

  it("builds general and custom repair links", () => {
    expect(buildGeneralWhatsAppUrl("9603842224")).toContain("https://wa.me/919603842224?text=");
    expect(decodeURIComponent(buildGeneralWhatsAppUrl("9603842224"))).toContain(
      "Srinivas Jewellery & Works",
    );
    expect(decodeURIComponent(buildCustomRepairWhatsAppUrl("9603842224"))).toContain(
      "custom jewellery design or jewellery repair",
    );
  });
});
