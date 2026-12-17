"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ChevronDown,
  Globe,
  Heart,
  Menu,
  Search,
  X,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { getLocalizedValue } from "@/features/catalogue/query";
import { useWishlist } from "@/features/wishlist/use-wishlist";
import { trackGaEvent } from "@/lib/analytics/ga4-events";
import type {
  CategoryItem,
  CollectionItem,
  MaterialItem,
  SiteSettings,
} from "@/types/catalogue";
import type { AppLocale } from "@/types/locale";

export function SiteHeader({
  locale,
  materials,
  categories,
  collections,
  siteSettings,
}: {
  locale: AppLocale;
  materials: MaterialItem[];
  categories: CategoryItem[];
  collections: CollectionItem[];
  siteSettings: SiteSettings;
}) {
  const tNav = useTranslations("nav");
  const tBrand = useTranslations("brand");
  const pathname = usePathname();
  const router = useRouter();
  const { count, hydrated } = useWishlist();

  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCatOpen, setMobileCatOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const megaContainerRef = useRef<HTMLDivElement | null>(null);
  const megaTriggerRef = useRef<HTMLButtonElement | null>(null);
  const openedByHoverRef = useRef(false);
  const hoverOpenedAtRef = useRef(0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (megaOpen) {
          setMegaOpen(false);
          megaTriggerRef.current?.focus();
        }
        if (mobileOpen) {
          setMobileOpen(false);
        }
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (
        megaOpen &&
        megaContainerRef.current &&
        !megaContainerRef.current.contains(event.target as Node)
      ) {
        setMegaOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [megaOpen, mobileOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    const query = trimmed ? `?q=${encodeURIComponent(trimmed)}` : "";
    if (trimmed) {
      trackGaEvent("search", { search_term: trimmed, locale });
    }
    setMegaOpen(false);
    setMobileOpen(false);
    router.push(`/${locale}/search${query}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#C5A059]/30 bg-[#141210]/95 text-[#FAF7F0] backdrop-blur-md">
      {/* Primary Row: Brand Identity + Utilities */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 lg:px-8 lg:py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={tNav("openMenu")}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#C5A059]/30 text-[#FAF7F0] hover:bg-[#C5A059]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059] lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
          >
            <Image
              src={siteSettings.logoUrl}
              alt={tBrand("name")}
              width={44}
              height={44}
              className="h-9 w-9 shrink-0 rounded-full border border-[#C5A059]/70 object-cover sm:h-11 sm:w-11"
              priority
            />
            <div className="min-w-0">
              <p className="font-display text-xs leading-tight font-semibold tracking-wide text-[#C5A059] sm:text-base lg:text-lg lg:whitespace-nowrap">
                {tBrand("name")}
              </p>
              <p className="hidden truncate text-[11px] text-[#FAF7F0]/75 sm:block">
                {tBrand("locationShort")}
              </p>
            </div>
          </Link>
        </div>

        {/* Right Utilities: Search, Wishlist, Language Switcher */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <form onSubmit={handleSearchSubmit} className="hidden items-center md:flex">
            <label htmlFor="header-search-input" className="sr-only">
              {tNav("searchPlaceholder")}
            </label>
            <div className="relative">
              <input
                id="header-search-input"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={tNav("searchPlaceholder")}
                className="h-10 w-52 rounded-full border border-[#C5A059]/35 bg-[#1E1B18] pr-9 pl-3.5 text-xs text-[#FAF7F0] placeholder:text-[#FAF7F0]/55 focus:w-64 focus:border-[#C5A059] focus:outline-none"
              />
              <button
                type="submit"
                aria-label={tNav("searchButton")}
                className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full p-1.5 text-[#C5A059] hover:bg-[#C5A059]/15"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>

          <Link
            href="/search"
            aria-label={tNav("searchButton")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#FAF7F0] hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-[#C5A059] md:hidden"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            href="/wishlist"
            aria-label={tNav("wishlist")}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-md text-[#FAF7F0] hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-[#C5A059]"
          >
            <Heart className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            {hydrated && count > 0 && (
              <span
                data-testid="wishlist-badge-count"
                className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C5A059] px-1 text-[10px] font-bold text-[#141210]"
              >
                {count}
              </span>
            )}
          </Link>

          <div
            role="group"
            aria-label={tNav("switchLanguage")}
            className="flex items-center gap-0.5 rounded-md border border-[#C5A059]/30 p-0.5"
          >
            <Globe className="ml-1 hidden h-3.5 w-3.5 text-[#C5A059] sm:block" aria-hidden="true" />
            <Link
              href={pathname || "/"}
              locale="en"
              onClick={() => {
                if (locale !== "en") {
                  trackGaEvent("language_switch", {
                    from_locale: locale,
                    to_locale: "en",
                    page_path: pathname || "/",
                  });
                }
              }}
              className={`rounded px-2 py-1.5 text-[11px] font-semibold transition-colors sm:px-2.5 sm:text-xs ${
                locale === "en"
                  ? "bg-[#C5A059] text-[#141210]"
                  : "text-[#FAF7F0] hover:text-[#C5A059]"
              }`}
            >
              EN
            </Link>
            <Link
              href={pathname || "/"}
              locale="te"
              onClick={() => {
                if (locale !== "te") {
                  trackGaEvent("language_switch", {
                    from_locale: locale,
                    to_locale: "te",
                    page_path: pathname || "/",
                  });
                }
              }}
              className={`rounded px-2 py-1.5 text-[11px] font-semibold transition-colors sm:px-2.5 sm:text-xs ${
                locale === "te"
                  ? "bg-[#C5A059] text-[#141210]"
                  : "text-[#FAF7F0] hover:text-[#C5A059]"
              }`}
            >
              తెలుగు
            </Link>
          </div>
        </div>
      </div>

      {/* Secondary Row (Desktop): Unclipped Single-Line Navigation + Mega Menu */}
      <div className="hidden border-t border-[#C5A059]/15 lg:block">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-8 py-1.5"
        >
          <Link
            href="/"
            className="rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap text-[#FAF7F0] transition-colors hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
          >
            {tNav("home")}
          </Link>

          <div
            ref={megaContainerRef}
            className="relative"
            onMouseEnter={() => {
              if (!megaOpen) {
                openedByHoverRef.current = true;
                hoverOpenedAtRef.current = Date.now();
                setMegaOpen(true);
              }
            }}
            onMouseLeave={() => {
              openedByHoverRef.current = false;
              setMegaOpen(false);
            }}
          >
            <button
              ref={megaTriggerRef}
              type="button"
              aria-expanded={megaOpen}
              aria-controls="desktop-jewellery-mega-menu"
              onClick={() => {
                if (openedByHoverRef.current) {
                  openedByHoverRef.current = false;
                  if (Date.now() - hoverOpenedAtRef.current < 350) {
                    setMegaOpen(true);
                    return;
                  }
                  setMegaOpen(false);
                  return;
                }
                setMegaOpen((prev) => !prev);
              }}
              className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap text-[#FAF7F0] transition-colors hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
            >
              <span>{tNav("jewellery")}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${megaOpen ? "rotate-180 text-[#C5A059]" : ""}`}
                aria-hidden="true"
              />
            </button>

            {megaOpen && (
              <div
                id="desktop-jewellery-mega-menu"
                role="region"
                aria-label={tNav("megaMenuLabel")}
                className="fixed inset-x-0 top-[108px] z-50 mx-auto max-w-6xl rounded-b-2xl border border-[#C5A059]/35 bg-[#FAF7F0] p-6 text-[#141210] shadow-2xl"
              >
                <div className="grid grid-cols-12 gap-6">
                  {/* Materials Column */}
                  <div className="col-span-3 border-r border-[#E8E1D5] pr-4">
                    <p className="text-xs font-semibold tracking-wider text-[#722F37] uppercase">
                      {tNav("byMaterial")}
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {materials.map((mat) => (
                        <li key={mat.id}>
                          <Link
                            href={`/jewellery/${mat.slug}`}
                            onClick={() => setMegaOpen(false)}
                            className="block rounded-md px-2.5 py-2 text-sm font-medium text-[#141210] transition-colors hover:bg-[#141210]/5 hover:text-[#722F37] focus-visible:outline-2 focus-visible:outline-[#C5A059]"
                          >
                            {getLocalizedValue(mat.name, locale).value}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 border-t border-[#E8E1D5] pt-3">
                      <Link
                        href="/jewellery"
                        onClick={() => setMegaOpen(false)}
                        className="inline-flex text-xs font-semibold text-[#7A591E] underline underline-offset-4 hover:text-[#722F37]"
                      >
                        {tNav("viewAllJewellery")}
                      </Link>
                    </div>
                  </div>

                  {/* Categories with Images */}
                  <div className="col-span-6">
                    <p className="text-xs font-semibold tracking-wider text-[#722F37] uppercase">
                      {tNav("byCategory")}
                    </p>
                    <div className="mt-3 grid grid-cols-3 gap-2.5">
                      {categories.slice(0, 9).map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/category/${cat.slug}`}
                          onClick={() => setMegaOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg border border-[#E8E1D5] bg-white p-2 transition-colors hover:border-[#C5A059] focus-visible:outline-2 focus-visible:outline-[#C5A059]"
                        >
                          <Image
                            src={cat.image}
                            alt={getLocalizedValue(cat.name, locale).value}
                            width={36}
                            height={42}
                            className="h-10 w-9 shrink-0 rounded object-cover"
                          />
                          <span className="truncate text-xs font-medium text-[#141210]">
                            {getLocalizedValue(cat.name, locale).value}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Collections Column */}
                  <div className="col-span-3 border-l border-[#E8E1D5] pl-4">
                    <p className="text-xs font-semibold tracking-wider text-[#722F37] uppercase">
                      {tNav("byCollection")}
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {collections.map((col) => (
                        <li key={col.id}>
                          <Link
                            href={`/collections/${col.slug}`}
                            onClick={() => setMegaOpen(false)}
                            className="block rounded-md px-2.5 py-1.5 text-sm text-[#4A433D] transition-colors hover:bg-[#141210]/5 hover:text-[#722F37] focus-visible:outline-2 focus-visible:outline-[#C5A059]"
                          >
                            {getLocalizedValue(col.name, locale).value}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/collections"
            className="rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap text-[#FAF7F0] transition-colors hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
          >
            {tNav("collections")}
          </Link>
          <Link
            href="/about"
            className="rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap text-[#FAF7F0] transition-colors hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
          >
            {tNav("about")}
          </Link>
          <Link
            href="/services"
            className="rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap text-[#FAF7F0] transition-colors hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
          >
            {tNav("services")}
          </Link>
          <Link
            href="/contact"
            className="rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap text-[#FAF7F0] transition-colors hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
          >
            {tNav("contact")}
          </Link>
        </nav>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-[#141210] p-5 text-[#FAF7F0] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#C5A059]/25 pb-4">
              <span className="font-display text-base font-semibold text-[#C5A059]">
                {tBrand("name")}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={tNav("closeMenu")}
                className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[#FAF7F0] hover:bg-[#C5A059]/15"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="mt-4">
              <div className="flex gap-2">
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={tNav("searchPlaceholder")}
                  className="h-11 flex-1 rounded-md border border-[#C5A059]/35 bg-[#1E1B18] px-3 text-sm text-[#FAF7F0]"
                />
                <button
                  type="submit"
                  aria-label={tNav("searchButton")}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-[#C5A059] text-[#141210]"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>

            <nav className="mt-5 space-y-1">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-[#C5A059]/15"
              >
                {tNav("home")}
              </Link>
              <Link
                href="/jewellery"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-[#C5A059]/15"
              >
                {tNav("viewAllJewellery")}
              </Link>

              <div>
                <button
                  type="button"
                  aria-expanded={mobileCatOpen}
                  onClick={() => setMobileCatOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-md px-3 py-3 text-sm font-medium hover:bg-[#C5A059]/15"
                >
                  <span>{tNav("byCategory")}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${mobileCatOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {mobileCatOpen && (
                  <div className="mt-1 space-y-1 pl-4">
                    {materials.map((mat) => (
                      <Link
                        key={mat.id}
                        href={`/jewellery/${mat.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded px-3 py-2 text-xs text-[#C5A059] hover:bg-[#C5A059]/10"
                      >
                        {getLocalizedValue(mat.name, locale).value}
                      </Link>
                    ))}
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded px-3 py-2 text-xs text-[#FAF7F0]/85 hover:bg-[#C5A059]/10"
                      >
                        {getLocalizedValue(cat.name, locale).value}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/collections"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-[#C5A059]/15"
              >
                {tNav("collections")}
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-[#C5A059]/15"
              >
                {tNav("about")}
              </Link>
              <Link
                href="/services"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-[#C5A059]/15"
              >
                {tNav("services")}
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-[#C5A059]/15"
              >
                {tNav("contact")}
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-[#C5A059]/15"
              >
                {tNav("wishlist")} {hydrated && count > 0 ? `(${count})` : ""}
              </Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
