"use client";

import { useCallback, useSyncExternalStore } from "react";

export const WISHLIST_STORAGE_KEY = "sjw_wishlist_v1";

export interface WishlistStorageEntry {
  productId: string;
  slug: string;
  addedAt: string;
}

const EMPTY_WISHLIST: WishlistStorageEntry[] = [];
let cachedRaw: string | null = null;
let cachedParsed: WishlistStorageEntry[] = EMPTY_WISHLIST;

export function readWishlistFromStorage(): WishlistStorageEntry[] {
  if (typeof window === "undefined") {
    return EMPTY_WISHLIST;
  }
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = EMPTY_WISHLIST;
      return EMPTY_WISHLIST;
    }
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_WISHLIST;
    const valid = parsed.filter(
      (item): item is WishlistStorageEntry =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as WishlistStorageEntry).productId === "string" &&
        typeof (item as WishlistStorageEntry).slug === "string",
    );
    cachedRaw = raw;
    cachedParsed = valid;
    return valid;
  } catch {
    return EMPTY_WISHLIST;
  }
}

export function writeWishlistToStorage(entries: WishlistStorageEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(entries);
    cachedRaw = serialized;
    cachedParsed = entries;
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, serialized);
    window.dispatchEvent(new Event("sjw-wishlist-updated"));
  } catch {
    // Ignore storage quota or private-mode exceptions gracefully
  }
}

function subscribeWishlist(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === WISHLIST_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("sjw-wishlist-updated", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("sjw-wishlist-updated", callback);
  };
}

function subscribeNoop() {
  return () => {};
}

export function useWishlist() {
  const items = useSyncExternalStore(
    subscribeWishlist,
    readWishlistFromStorage,
    () => EMPTY_WISHLIST,
  );
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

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
  }, []);

  const removeItem = useCallback((productId: string) => {
    const current = readWishlistFromStorage();
    const next = current.filter((entry) => entry.productId !== productId);
    writeWishlistToStorage(next);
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
    writeWishlistToStorage(EMPTY_WISHLIST);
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
