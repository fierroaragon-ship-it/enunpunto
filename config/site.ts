export const siteConfig = {
  name: "ENUNPUNTO",
  descriptor: "Property Care & Smart Living",
  baseUrl: process.env.ENUNPUNTO_SITE_ORIGIN || process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://enunpunto.com"),
  domain: "enunpunto.com",
  logoPath: "/brand/enunpunto-logo-clean.png",
  logoOriginalPath: "/brand/enunpunto-logo.png",
  logoCleanPath: "/brand/enunpunto-logo-clean.png",
  logoLightPath: "/brand/enunpunto-logo-light.png",
  symbolPath: "/brand/enunpunto-symbol-clean.png",
  symbolLightPath: "/brand/enunpunto-symbol-light.png",
  logoStatus: "Official logo asset",
  provisionalImages: true,
};
