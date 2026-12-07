import { editorial, sections } from './editorial.mjs';

import { refinement } from './refinement-copy.mjs';

export const homes = { es: '/', en: '/en', de: '/de', ru: '/ru' };
export const languages = { es: 'Español', en: 'English', de: 'Deutsch', ru: 'Русский' };
export const pageKeys = ['home', ...sections.slice(0,3), 'senior', ...sections.slice(4)];

export function pathForPage(lang, page = 'home') {
  if (page === 'home') return homes[lang];
  const slug = page === 'senior' ? refinement[lang].senior[0] : editorial[lang].slugs[sections.indexOf(page)];
  const prefix = lang === 'es' ? '/soluciones' : homes[lang];
  return `${prefix}/${slug}`;
}

export function pageForSlug(lang, slug) {
  if (slug === refinement[lang].senior[0]) return 'senior';
  return sections[editorial[lang].slugs.indexOf(slug)];
}

export function careDestination(lang) {
  return `${pathForPage(lang,'senior')}#residential-care`;
}
