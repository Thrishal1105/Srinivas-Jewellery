import type {
  AvailabilityStatus,
  CatalogueSortOption,
} from "@/types/catalogue";

export interface ParsedCatalogueSearchParams {
  q: string;
  material: string;
  category: string;
  collection: string;
  purity: string;
  weightMin: string;
  weightMax: string;
  occasion: string;
  availability: AvailabilityStatus | "";
  sort: CatalogueSortOption;
}

function firstString(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? "";
  return val ?? "";
}

export function parseCatalogueSearchParams(
  raw: Record<string, string | string[] | undefined>,
): ParsedCatalogueSearchParams {
  const sortRaw = firstString(raw.sort);
  const sort: CatalogueSortOption =
    sortRaw === "featured" || sortRaw === "name_asc" ? sortRaw : "newest";

  const availRaw = firstString(raw.availability);
  const availability: AvailabilityStatus | "" =
    availRaw === "in_stock" ||
    availRaw === "out_of_stock" ||
    availRaw === "made_to_order"
      ? availRaw
      : "";

  return {
    q: firstString(raw.q),
    material: firstString(raw.material),
    category: firstString(raw.category),
    collection: firstString(raw.collection),
    purity: firstString(raw.purity),
    weightMin: firstString(raw.weightMin),
    weightMax: firstString(raw.weightMax),
    occasion: firstString(raw.occasion),
    availability,
    sort,
  };
}
