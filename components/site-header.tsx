import Link from "next/link";
import Image from "next/image";
import { content } from "@/content/site-content";
import { siteConfig } from "@/config/site";
import { pathFor, type Locale } from "@/lib/routes";
import { LanguageSwitch } from "@/components/language-switch";
import { ScrollState } from "@/components/scroll-state";

export function SiteHeader({ locale }: { locale: Locale }) {
  const copy = content[locale];
  const seniorLink = <a href={pathFor(locale,"seniorSafeHomes")}>{locale === "es" ? "Adultos mayores" : "Older adults"}</a>;

  return (
    <header className="site-header">
      <ScrollState />
      <Link prefetch={false} className="brand" href={pathFor(locale, "home")} aria-label="ENUNPUNTO home">
        <Image className="brand-symbol" src={siteConfig.symbolPath} alt="" width={263} height={150} priority />
        <span className="brand-lockup">
          <span className="brand-name">{siteConfig.name}</span>
          <span className="brand-descriptor">{siteConfig.descriptor}</span>
        </span>
      </Link>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {copy.nav.filter(item => item.page !== "contact").map((item) => (
          <Link prefetch={false} key={item.page} href={pathFor(locale, item.page)}>
            {item.label}
          </Link>
        ))}
        {seniorLink}
      </nav>
      <div className="header-actions">
        <LanguageSwitch locale={locale} label={copy.switchLabel} />
        <Link prefetch={false} className="button small" href={pathFor(locale, "contact")}>
          {copy.ctaLabel}
        </Link>
      </div>
      <details className="mobile-menu">
        <summary>{locale === "en" ? "Menu" : "Menú"}</summary>
        <div>
          <Link prefetch={false} className="mobile-brand" href={pathFor(locale, "home")} aria-label="ENUNPUNTO home">
            <Image className="brand-symbol" src={siteConfig.symbolPath} alt="" width={263} height={150} />
            <span className="brand-lockup">
              <span className="brand-name">{siteConfig.name}</span>
              <span className="brand-descriptor">{siteConfig.descriptor}</span>
            </span>
          </Link>
          {copy.nav.filter(item => item.page !== "contact").map((item) => (
            <Link prefetch={false} key={item.page} href={pathFor(locale, item.page)}>
              {item.label}
            </Link>
          ))}
          {seniorLink}
          <Link prefetch={false} className="button" href={pathFor(locale, "contact")}>
            {copy.ctaLabel}
          </Link>
        </div>
      </details>
    </header>
  );
}
