import { describe, expect, it } from "vitest";
import { BRAND_COLOURS, BRAND_TYPOGRAPHY } from "@/lib/design-tokens";

describe("design tokens", () => {
  it("defines the approved Phase 1 colour tokens", () => {
    expect(BRAND_COLOURS.obsidian).toBe("#141210");
    expect(BRAND_COLOURS.gold).toBe("#C5A059");
    expect(BRAND_COLOURS.ivory).toBe("#FAF7F0");
    expect(BRAND_COLOURS.maroon).toBe("#722F37");
    expect(BRAND_COLOURS.white).toBe("#FFFFFF");
  });

  it("defines English and Telugu typography families", () => {
    expect(BRAND_TYPOGRAPHY.englishHeading).toBe("Playfair Display");
    expect(BRAND_TYPOGRAPHY.englishBody).toBe("Inter");
    expect(BRAND_TYPOGRAPHY.telugu).toBe("Noto Sans Telugu");
  });
});
