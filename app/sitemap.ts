import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { pathFor, slugs, type PageKey } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = (Object.keys(slugs.en) as PageKey[]).filter((page) => page !== "home");
  const homeAlternates = Object.fromEntries(Object.entries({
    es: "/", en: "/en", de: "/de", ru: "/ru", "x-default": "/"
  }).map(([lang, path]) => [lang, `${siteConfig.baseUrl}${path}`]));
  const homes = ["/", "/en", "/de", "/ru"].map((path) => ({
    url: `${siteConfig.baseUrl}${path}`,
    alternates: { languages: homeAlternates },
  }));
  return homes.concat(pages.flatMap((page) => [
    {
      url: `${siteConfig.baseUrl}${pathFor("en", page)}`,
      lastModified: new Date(),
      alternates: {
        languages: {
          en: `${siteConfig.baseUrl}${pathFor("en", page)}`,
          es: `${siteConfig.baseUrl}${pathFor("es", page)}`,
        },
      },
    },
    {
      url: `${siteConfig.baseUrl}${pathFor("es", page)}`,
      lastModified: new Date(),
      alternates: {
        languages: {
          en: `${siteConfig.baseUrl}${pathFor("en", page)}`,
          es: `${siteConfig.baseUrl}${pathFor("es", page)}`,
        },
      },
    },
  ]));
}
