import { editorial, sections } from './editorial.mjs';

export const homes = { es: '/', en: '/en', de: '/de', ru: '/ru' };
export const languages = { es: 'Español', en: 'English', de: 'Deutsch', ru: 'Русский' };
export const pageKeys = ['home', ...sections];

export function pathForPage(lang, page = 'home') {
  if (page === 'home') return homes[lang];
  const slug = editorial[lang].slugs[sections.indexOf(page)];
  const prefix = lang === 'es' ? '/soluciones' : homes[lang];
  return `${prefix}/${slug}`;
}

export function pageForSlug(lang, slug) {
  return sections[editorial[lang].slugs.indexOf(slug)];
}
