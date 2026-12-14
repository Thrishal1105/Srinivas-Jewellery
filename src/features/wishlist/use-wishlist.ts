"use client";

import { useCallback, useEffect, useState } from "react";

export const WISHLIST_STORAGE_KEY = "sjw_wishlist_v1";

export interface WishlistStorageEntry {
  productId: string;
  slug: string;
  addedAt: string;
}

export function readWishlistFromStorage(): WishlistStorageEntry[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is WishlistStorageEntry =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as WishlistStorageEntry).productId === "string" &&
        typeof (item as WishlistStorageEntry).slug === "string",
    );
  } catch {
    return [];
  }
}

export function writeWishlistToStorage(entries: WishlistStorageEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new Event("sjw-wishlist-updated"));
  } catch {
    // Ignore storage quota or private-mode exceptions gracefully
  }
}

export function useWishlist() {
  const [items, setItems] = useState<WishlistStorageEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => {
      setItems(readWishlistFromStorage());
      setHydrated(true);
    };

    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("sjw-wishlist-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("sjw-wishlist-updated", sync);
    };
  }, []);

  const isSaved = useCallback(
    (productId: string) => items.some((entry) => entry.productId === productId),
    [items],
  );

  const addItem = useCallback((productId: string, slug: string) => {
    const current = readWishlistFromStorage();
    if (current.some((entry) => entry.productId === productId)) return;
    const next: WishlistStorageEntry[] = [
      { productId, slug, addedAt: new Date().toISOString() },
      ...current,
    ];
    writeWishlistToStorage(next);
    setItems(next);
  }, []);

  const removeItem = useCallback((productId: string) => {
    const current = readWishlistFromStorage();
    const next = current.filter((entry) => entry.productId !== productId);
    writeWishlistToStorage(next);
    setItems(next);
  }, []);

  const toggleItem = useCallback(
    (productId: string, slug: string) => {
      if (isSaved(productId)) {
        removeItem(productId);
        return false;
      }
      addItem(productId, slug);
      return true;
    },
    [addItem, isSaved, removeItem],
  );

  const clearAll = useCallback(() => {
    writeWishlistToStorage([]);
    setItems([]);
  }, []);

  return {
    items,
    count: items.length,
    hydrated,
    isSaved,
    addItem,
    removeItem,
    toggleItem,
    clearAll,
  };
}
