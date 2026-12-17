import { siteConfig } from "@/config/site";
import { pathFor, slugs } from "@/lib/routes";

import { homes, pageKeys, pathForPage } from "../commercial/navigation.mjs";

export const dynamic = "force-dynamic";

export default function sitemap() {
  const pages = Object.keys(slugs.en).filter((page) => page !== "home" && page !== "propertyCare" && page !== "seniorSafeHomes");
  const localeKeys = Object.keys(homes);
  const commercial = pageKeys.flatMap((page) => {
    const languages = Object.fromEntries(localeKeys.map((lang) => [
      lang, `${siteConfig.baseUrl}${pathForPage(lang, page)}`
    ]));
    languages["x-default"] = languages.es;
    return localeKeys.map((lang) => ({ url: languages[lang], alternates: { languages } }));
  });
  return commercial.concat(pages.flatMap((page) => [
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
