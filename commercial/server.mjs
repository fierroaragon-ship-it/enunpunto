import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { render, routes } from './page.mjs';

const origin = process.env.ENUNPUNTO_SITE_ORIGIN ? new URL(process.env.ENUNPUNTO_SITE_ORIGIN).origin : '';
if (origin && !/^https?:\/\/[a-z0-9.:[\]-]+$/i.test(origin)) throw new Error('Invalid ENUNPUNTO_SITE_ORIGIN');
const recipient = process.env.ENUNPUNTO_CONTACT_EMAIL ?? '';
if (recipient && !/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(recipient)) throw new Error('Invalid ENUNPUNTO_CONTACT_EMAIL');

const pages = new Map(Object.entries(routes).map(([lang,path]) => [path, render(lang, origin, recipient)]));
const assets = new Map([
  ['/site.css', ['text/css', readFileSync(new URL('./site.css', import.meta.url))]],
  ['/site.js', ['text/javascript', readFileSync(new URL('./site.js', import.meta.url))]],
  ['/robots.txt', ['text/plain', origin ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n']]
]);
if (origin) assets.set('/sitemap.xml', ['application/xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.values(routes).map(path=>`<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>`]);

createServer((request, response) => {
  const path = request.url.split('?')[0];
  const headers = {
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer'
  };
  if (!['GET','HEAD'].includes(request.method)) {
    response.writeHead(405, { ...headers, Allow: 'GET, HEAD' }).end();
    return;
  }
  if (pages.has(path + '/')) {
    response.writeHead(308, { ...headers, Location: path + '/' }).end();
    return;
  }
  const result = pages.has(path) ? ['text/html', pages.get(path)] : assets.get(path);
  response.writeHead(result ? 200 : 404, { ...headers, 'Content-Type': `${result?.[0] ?? 'text/plain'}; charset=utf-8` });
  response.end(request.method === 'HEAD' ? undefined : result?.[1] ?? '404');
}).listen(Number(process.env.ENUNPUNTO_SITE_PORT ?? 4175), '127.0.0.1', function () {
  console.log(`ENUNPUNTO Commercial: http://127.0.0.1:${this.address().port}`);
});
