import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { render, routes } from './page.mjs';

import { getOrigin, getRecipient, pageHeaders } from './config.mjs';

const origin = getOrigin(process.env.ENUNPUNTO_SITE_ORIGIN);
const recipient = getRecipient(process.env.ENUNPUNTO_CONTACT_EMAIL);

const pages = new Map(Object.entries(routes).map(([lang,path]) => [path, render(lang, origin, recipient)]));
const assets = new Map([
  ['/commercial/site.css', ['text/css', readFileSync(new URL('../public/commercial/site.css', import.meta.url))]],
  ['/commercial/site.js', ['text/javascript', readFileSync(new URL('../public/commercial/site.js', import.meta.url))]],
  ['/images/modern-home.jpg', ['image/jpeg', readFileSync(new URL('../public/images/modern-home.jpg', import.meta.url))]],
  ['/icons/favicon.svg', ['image/svg+xml', readFileSync(new URL('../public/icons/favicon.svg', import.meta.url))]],
  ['/robots.txt', ['text/plain', origin ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n']]
]);
if (origin) assets.set('/sitemap.xml', ['application/xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.values(routes).map(path=>`<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>`]);

createServer((request, response) => {
  const path = request.url.split('?')[0];
  const headers = pageHeaders;
  if (!['GET','HEAD'].includes(request.method)) {
    response.writeHead(405, { ...headers, Allow: 'GET, HEAD' }).end();
    return;
  }
  if (path.length > 1 && path.endsWith('/') && pages.has(path.slice(0,-1))) {
    response.writeHead(308, { ...headers, Location: path.slice(0,-1) }).end();
    return;
  }
  const result = pages.has(path) ? ['text/html', pages.get(path)] : assets.get(path);
  const type = result?.[0] ?? 'text/plain';
  response.writeHead(result ? 200 : 404, { ...headers, 'Content-Type': type.startsWith('image/') ? type : `${type}; charset=utf-8` });
  response.end(request.method === 'HEAD' ? undefined : result?.[1] ?? '404');
}).listen(Number(process.env.ENUNPUNTO_SITE_PORT ?? 4175), '127.0.0.1', function () {
  console.log(`ENUNPUNTO Commercial: http://127.0.0.1:${this.address().port}`);
});
