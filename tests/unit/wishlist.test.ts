import { beforeEach, describe, expect, it } from "vitest";
import {
  WISHLIST_STORAGE_KEY,
  readWishlistFromStorage,
  writeWishlistToStorage,
} from "@/features/wishlist/use-wishlist";

describe("Wishlist localStorage helpers", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("persists and reads wishlist entries safely", () => {
    writeWishlistToStorage([
      { productId: "prod-001", slug: "lakshmi-temple-gold-haram", addedAt: "2026-12-14T00:00:00Z" },
    ]);
    const items = readWishlistFromStorage();
    expect(items).toHaveLength(1);
    expect(items[0]?.productId).toBe("prod-001");
  });

  it("returns empty array on corrupted storage data", () => {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, "{not-valid-json");
    expect(readWishlistFromStorage()).toEqual([]);
  });
});
