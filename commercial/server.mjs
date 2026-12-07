import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { render } from './page.mjs';
import { technologyLogos } from './technology-belts.mjs';
import { careDestination, homes, pageKeys, pathForPage } from './navigation.mjs';
import { getOrigin, getRecipient, pageHeaders } from './config.mjs';

const origin = getOrigin(process.env.ENUNPUNTO_SITE_ORIGIN);
const recipient = getRecipient(process.env.ENUNPUNTO_CONTACT_EMAIL);
const locales = Object.keys(homes);
const pages = new Map(locales.flatMap(lang => pageKeys.map(page => [
  pathForPage(lang, page), render(lang, origin, recipient, page)
])));
const oldCareRoutes = new Map(locales.map(lang => [pathForPage(lang,'care'),careDestination(lang)]));
const assets = new Map();
const files = {
  ...Object.fromEntries(technologyLogos.map(file =>
    [`/commercial/technology/${file}`, file.endsWith('.svg') ? 'image/svg+xml' : 'image/png'])),
  '/commercial/site.css': 'text/css; charset=utf-8',
  '/commercial/buttons.css': 'text/css; charset=utf-8',
  '/commercial/site.js': 'text/javascript; charset=utf-8',
  '/commercial/card-belt.js': 'text/javascript; charset=utf-8',
  '/commercial/sound.js': 'text/javascript; charset=utf-8',
  '/commercial/mouse-click.js': 'text/javascript; charset=utf-8',
  '/commercial/globe.js': 'text/javascript; charset=utf-8',
  '/commercial/globe-land.png': 'image/png',
  '/commercial/enterprise-rack.webp': 'image/webp',
  '/commercial/older-adults.webp': 'image/webp',
  '/images/lived-home.jpg': 'image/jpeg',
  '/images/maintenance-detail.jpg': 'image/jpeg',
  '/images/property-service.jpg': 'image/jpeg',
  '/commercial/globe.svg': 'image/svg+xml',
  '/commercial/enunpunto-demo-home.webp': 'image/webp',
  '/commercial/enunpunto-demo-residence.webp': 'image/webp',
  '/commercial/enunpunto-demo-central.webp': 'image/webp',
  '/brand/enunpunto-symbol-clean.png': 'image/png',
  '/fonts/manrope/manrope-latin.woff2': 'font/woff2',
  '/fonts/manrope/manrope-cyrillic.woff2': 'font/woff2',
  ...Object.fromEntries(['latin','latin-ext','cyrillic'].map(subset =>
    [`/fonts/poiret-one/${subset}.woff2`,'font/woff2'])),
  '/images/modern-home.jpg': 'image/jpeg',
  '/images/editorial-home.jpg': 'image/jpeg',
  '/images/discreet-technology.jpg': 'image/jpeg',
  '/images/senior-safe-home.jpg': 'image/jpeg',
  '/icons/favicon.svg': 'image/svg+xml'
};
for (const [path, type] of Object.entries(files)) {
  assets.set(path, [type, readFileSync(new URL(`../public${path}`, import.meta.url))]);
}
assets.set('/robots.txt', ['text/plain; charset=utf-8', origin ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n']);
if (origin) {
  const urls = [...pages.keys()].map(path => `<url><loc>${origin}${path}</loc></url>`).join('');
  assets.set('/sitemap.xml', ['application/xml; charset=utf-8', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`]);
}

createServer((request, response) => {
  const url = new URL(request.url,'http://localhost');
  const path = url.pathname;
  if (!['GET','HEAD'].includes(request.method)) {
    response.writeHead(405, { ...pageHeaders, Allow: 'GET, HEAD' }).end();
    return;
  }
  const care = oldCareRoutes.get(path.replace(/\/$/,''));
  if (care) {
    const [destination,anchor] = care.split('#');
    response.writeHead(308,{ ...pageHeaders, Location: `${destination}${url.search}#${anchor}` }).end();
    return;
  }
  const alias = path === '/es' ? '/' : path.length > 1 && path.endsWith('/') ? path.slice(0,-1) : null;
  if (alias && pages.has(alias)) {
    response.writeHead(308, { ...pageHeaders, Location: alias }).end();
    return;
  }
  const result = pages.has(path) ? ['text/html; charset=utf-8', pages.get(path)] : assets.get(path);
  response.writeHead(result ? 200 : 404, { ...pageHeaders, 'Content-Type': result?.[0] ?? 'text/plain; charset=utf-8' });
  response.end(request.method === 'HEAD' ? undefined : result?.[1] ?? '404');
}).listen(Number(process.env.ENUNPUNTO_SITE_PORT ?? 4175), '127.0.0.1', function () {
  console.log(`ENUNPUNTO Commercial: http://127.0.0.1:${this.address().port}`);
});
