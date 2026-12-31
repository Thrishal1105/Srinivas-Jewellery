import type seed from "./seed.json";
export type Photo = {
  key: string;
  width?: number;
  height?: number;
  bytes?: number;
};
export type Product = Omit<(typeof seed.products)[number], "photos"> & {
  photos: Photo[];
  kind?: string;
  grams?: string;
  purity?: string;
  size?: string;
};
export type Data = {
  products: Product[];
  rates: string[];
  updated: string | null;
  garbage: string[];
  library?: Asset[];
  settings?: Settings;
};
export const materials = ["Gold", "Silver", "Diamond", "Platinum"],
  categories = ["Neck", "Ears", "Wrist", "Rings", "Accents"],
  statuses = ["Reference", "Ask", "Available", "Unavailable"];
export const translate: Record<string, string> = {
  Gold: "బంగారం",
  Silver: "వెండి",
  Diamond: "వజ్రం",
  Platinum: "ప్లాటినం",
  Neck: "మెడ ఆభరణాలు",
  Ears: "చెవి ఆభరణాలు",
  Wrist: "చేతి ఆభరణాలు",
  Rings: "ఉంగరాలు",
  Accents: "చిన్న ఆభరణాలు",
  Reference: "నమూనా డిజైన్",
  Ask: "లభ్యత అడగండి",
  Available: "అందుబాటులో ఉంది",
  Unavailable: "అందుబాటులో లేదు",
};
export const brand = ["Srinivas Jewellery & Works", "శ్రీనివాస జ్యూవెల్లరి & వర్క్స్"];
export type Asset = Photo & { name: string };
export type Settings = {
  address: string;
  addressTe: string;
  hours: string;
  hoursTe: string;
  phone: string;
  whatsapp: string;
  map: string;
};
export const defaults = (wa: string): Settings => ({
  address: "Beside Sai Hospital, Shankar Ganj, Wanaparthy, Telangana",
  addressTe: "సాయి ఆసుపత్రి పక్కన, శంకర్ గంజ్, వనపర్తి, తెలంగాణ",
  phone: "919949489374",
  whatsapp: wa,
  hours: "",
  hoursTe: "",
  map: "",
});
export const kinds = [
  "Chains",
  "Necklaces",
  "Pendants",
  "Rings",
  "Bangles",
  "Earrings",
  "Anklets",
  "Nose pins",
  "Bracelets",
  "Charms",
  "Sets",
  "Other",
];
Object.assign(
  translate,
  Object.fromEntries(
    kinds.map((k, i) => [
      k,
      [
        "గొలుసులు",
        "హారాలు",
        "లాకెట్లు",
        "ఉంగరాలు",
        "గాజులు",
        "చెవిపోగులు",
        "పట్టీలు",
        "ముక్కుపుడకలు",
        "బ్రేస్లెట్లు",
        "చార్ములు",
        "సెట్లు",
        "ఇతరాలు",
      ][i],
    ]),
  ),
);
export function kind(p: Product) {
  if (p.kind) return p.kind;
  const byPhoto: Record<string, string> = {
    3: "Pendants",
    7: "Earrings",
    6: "Bangles",
    9: "Necklaces",
    5: "Necklaces",
    2: "Nose pins",
    12: "Anklets",
    15: "Rings",
    16: "Earrings",
    17: "Bangles",
    18: "Charms",
    10: "Sets",
    19: "Rings",
    20: "Earrings",
    21: "Bracelets",
    22: "Charms",
    11: "Chains",
    23: "Rings",
    24: "Earrings",
    25: "Bracelets",
    26: "Pendants",
  };
  return (
    byPhoto[p.photos[0]?.key.split("/ref/")[1]] ||
    ({ Rings: "Rings", Ears: "Earrings" } as Record<string, string>)[p.c] ||
    "Other"
  );
}
export function related(products: Product[], current: Product) {
  const score = (p: Product) =>
    Number(kind(p) === kind(current)) * 4 +
    Number(current.c === p.c) * 2 +
    Number(p.m === current.m);
  const seen = new Set([current.id]);
  return products
    .filter((p) => {
      if (seen.has(p.id) || !score(p)) return false;
      seen.add(p.id);
      return true;
    })
    .sort((a, b) => score(b) - score(a))
    .slice(0, 4);
}
export function assets(data: Data) {
  const list = new Map<string, Asset>();
  for (const p of data.products)
    for (const f of p.photos)
      if (f.key.startsWith("media/")) list.set(f.key, { ...f, name: p.n });
  for (const photo of data.library || []) list.set(photo.key, photo);
  return [...list.values()];
}
export function photoURL(media: string, key: string, w = 1600) {
  return (key.startsWith("/") ? key : media + "/" + key) + "-" + w + ".webp";
}
export function currentRates(d: Data, now = new Date()) {
  const day = (dt: Date) =>
    dt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });
  return d.updated && day(new Date(d.updated)) === day(now)
    ? d.rates
    : ["", "", ""];
}
export function mapAllowed(s: string) {
  if (!s) return true;
  try {
    const u = new URL(s);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      (["maps.app.goo.gl", "maps.google.com"].includes(u.hostname) ||
        (["google.com", "www.google.com"].includes(u.hostname) &&
          u.pathname.startsWith("/maps/")))
    );
  } catch {
    return false;
  }
}
