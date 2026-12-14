/**
 * Builds properly URL-encoded WhatsApp (wa.me) deep links for Srinivasa Jewellery & Works.
 * Tracks enquiry intent only; never exposes product prices.
 */

export function normalizeWhatsAppNumber(rawNumber: string): string {
  const digits = rawNumber.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function buildProductWhatsAppMessage(params: {
  productTitle: string;
  sku: string;
  productUrl: string;
}): string {
  return [
    "Hello, I am interested in this jewellery product.",
    "",
    `Product: ${params.productTitle}`,
    `SKU: ${params.sku}`,
    `Product Link: ${params.productUrl}`,
    "",
    "Please share the price and availability.",
    "",
    "Thank you.",
  ].join("\n");
}

export function buildProductWhatsAppUrl(params: {
  whatsappNumber: string;
  productTitle: string;
  sku: string;
  productUrl: string;
}): string {
  const phone = normalizeWhatsAppNumber(params.whatsappNumber);
  const message = buildProductWhatsAppMessage(params);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralWhatsAppUrl(
  whatsappNumber: string,
  customMessage?: string,
): string {
  const phone = normalizeWhatsAppNumber(whatsappNumber);
  const message =
    customMessage ??
    "Hello, I would like to enquire about jewellery at Srinivasa Jewellery & Works, Wanaparthy.";
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildCustomRepairWhatsAppUrl(whatsappNumber: string): string {
  return buildGeneralWhatsAppUrl(
    whatsappNumber,
    "Hello, I would like to enquire about custom jewellery design or jewellery repair services at Srinivasa Jewellery & Works, Wanaparthy.",
  );
}
