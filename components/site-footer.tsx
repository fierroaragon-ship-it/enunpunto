/* eslint-disable @next/next/no-html-link-for-pages -- Legal files are static Pages exports outside the Next router. */
import Link from "next/link";
import Image from "next/image";
import { content } from "@/content/site-content";
import { inquiryPath, pathFor, type PageKey, type Locale } from "@/lib/routes";
import { siteConfig } from "@/config/site";

export function SiteFooter({ locale, page }: { locale: Locale; page?: PageKey }) {
  const copy = content[locale];

  return (
    <footer className="site-footer" data-reveal>
      <div className="footer-brand">
        <Image className="footer-symbol" src={siteConfig.symbolLightPath} alt="" width={263} height={150} />
        <div className="footer-lockup">
          <span className="footer-name">{siteConfig.name}</span>
          <span className="footer-descriptor">{siteConfig.descriptor}</span>
        </div>
      </div>
      <nav aria-label="Footer navigation">
        <Link prefetch={false} href={pathFor(locale, "services")}>{copy.nav[0].label}</Link>
        <Link prefetch={false} href={pathFor(locale, "serviceAreas")}>{copy.nav[2].label}</Link>
        <Link prefetch={false} href={pathFor(locale, "about")}>{copy.nav[3].label}</Link>
        <a href={inquiryPath(locale,page)}>{copy.nav[4].label}</a>
        <Link prefetch={false} href={pathFor(locale, "privacy")}>{locale === "en" ? "Privacy" : "Privacidad"}</Link>
        <Link prefetch={false} href={pathFor(locale === "en" ? "es" : "en", "home")}>EN / ES</Link>
        <a href="/aviso-de-privacidad">Aviso de privacidad</a>
        <a href="/terminos-y-condiciones">Términos</a>
        <a href="/cookies">Cookies</a>
      </nav>
      <p className="site-credit">{locale === "en" ? "Website by FIKAMI" : "Sitio web por FIKAMI"}</p>
    </footer>
  );
}
