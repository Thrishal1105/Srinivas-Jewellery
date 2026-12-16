import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";
import {
  listCategories,
  listCollections,
  listMaterials,
  listPublishedSlugsForSitemapService,
} from "@/server/services/catalogue-service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteUrl().origin;
  const entries: MetadataRoute.Sitemap = [];

  const staticPaths = [
    "",
    "/jewellery",
    "/collections",
    "/about",
    "/services",
    "/contact",
    "/privacy-policy",
    "/terms",
  ];

  for (const path of staticPaths) {
    const languages = {
      en: `${origin}/en${path}`,
      te: `${origin}/te${path}`,
      "x-default": `${origin}/en${path}`,
    };
    entries.push({ url: `${origin}/en${path}`, alternates: { languages } });
    entries.push({ url: `${origin}/te${path}`, alternates: { languages } });
  }

  const [materials, categories, collections, products] = await Promise.all([
    listMaterials(),
    listCategories(),
    listCollections(),
    listPublishedSlugsForSitemapService(),
  ]);

  for (const mat of materials) {
    const languages = {
      en: `${origin}/en/jewellery/${mat.slug}`,
      te: `${origin}/te/jewellery/${mat.slug}`,
      "x-default": `${origin}/en/jewellery/${mat.slug}`,
    };
    entries.push({ url: languages.en, alternates: { languages } });
    entries.push({ url: languages.te, alternates: { languages } });
  }

  for (const cat of categories) {
    const languages = {
      en: `${origin}/en/category/${cat.slug}`,
      te: `${origin}/te/category/${cat.slug}`,
      "x-default": `${origin}/en/category/${cat.slug}`,
    };
    entries.push({ url: languages.en, alternates: { languages } });
    entries.push({ url: languages.te, alternates: { languages } });
  }

  for (const col of collections) {
    const languages = {
      en: `${origin}/en/collections/${col.slug}`,
      te: `${origin}/te/collections/${col.slug}`,
      "x-default": `${origin}/en/collections/${col.slug}`,
    };
    entries.push({ url: languages.en, alternates: { languages } });
    entries.push({ url: languages.te, alternates: { languages } });
  }

  for (const prod of products) {
    const enUrl = `${origin}/en/product/${prod.slug}`;
    const teUrl = `${origin}/te/product/${prod.slug}`;
    const languages: Record<string, string> = {
      en: enUrl,
      "x-default": enUrl,
    };
    if (prod.hasApprovedTe) {
      languages.te = teUrl;
    }

    entries.push({
      url: enUrl,
      lastModified: prod.updatedAt,
      alternates: { languages },
    });
    if (prod.hasApprovedTe) {
      entries.push({
        url: teUrl,
        lastModified: prod.updatedAt,
        alternates: { languages },
      });
    }
  }

  return entries;
}
