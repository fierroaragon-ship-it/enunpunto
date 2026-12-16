import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { getOrigin, getRecipient, pageHeaders } from '../commercial/config.mjs';
import { careDestination, homes, pageKeys, pathForPage } from '../commercial/navigation.mjs';
import { render } from '../commercial/page.mjs';
import { pathFor, slugs } from '../lib/routes.ts';

const origin = getOrigin(process.env.ENUNPUNTO_SITE_ORIGIN || "https://enunpunto.com");
if (!origin.startsWith('https://')) throw new Error('Set ENUNPUNTO_SITE_ORIGIN to the HTTPS production address.');

const recipient = getRecipient(process.env.ENUNPUNTO_CONTACT_EMAIL || process.env.CONTACT_EMAIL);
const output = resolve('out');
execFileSync(process.execPath, ['node_modules/next/dist/bin/next','build'], {
  stdio: 'inherit',
  env: { ...process.env, ENUNPUNTO_CLOUDFLARE_EXPORT:'1', NEXT_PUBLIC_SITE_URL:origin }
});

const commercial = [];
const entries = [];
for (const page of pageKeys) {
  const alternates = Object.fromEntries(Object.keys(homes).map(lang => [lang,pathForPage(lang,page)]));
  alternates['x-default'] = alternates.es;
  for (const lang of Object.keys(homes)) {
    const path = alternates[lang];
    const file = resolve(output,path === '/' ? 'index.html' : `.${path}.html`);
    await mkdir(dirname(file),{recursive:true});
    await writeFile(file,render(lang,origin,recipient,page));
    entries.push({path,alternates});
    commercial.push(path);
  }
}
for (const page of Object.keys(slugs.en).filter(key => key !== 'home' && key !== 'propertyCare')) {
  const alternates = { en:pathFor('en',page), es:pathFor('es',page) };
  for (const path of Object.values(alternates)) {
    // Fail the release if Next did not export an existing page.
    await readFile(resolve(output,`.${path}.html`));
    entries.push({path,alternates});
  }
}
const sitemap = entries.map(({path,alternates}) => `  <url><loc>${origin}${path}</loc>${Object.entries(alternates).map(([lang,href]) =>
  `<xhtml:link rel="alternate" hreflang="${lang}" href="${origin}${href}"/>`).join('')}</url>`).join('\n');
await writeFile(resolve(output,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemap}\n</urlset>\n`);
await writeFile(resolve(output,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
const redirects = [
  ['/es','/'],
  ['/index.html','/'],
  ...Object.keys(homes).map(lang => [pathForPage(lang,'care'),careDestination(lang)]),
  [`/${slugs.en.propertyCare}`,careDestination('en')],
  [`/es/${slugs.es.propertyCare}`,careDestination('es')]
];
await writeFile(resolve(output,'_redirects'),redirects.map(([from,to])=>`${from} ${to} 308`).join('\n')+'\n');

const headers = {
  ...pageHeaders,
  // Pages injects one beacon at deployment time when Web Analytics is enabled.
  'Content-Security-Policy': pageHeaders['Content-Security-Policy']
    .replace("script-src 'self'", "script-src 'self' https://static.cloudflareinsights.com")
    .replace("connect-src 'none'", "connect-src 'self' https://cloudflareinsights.com")
};
const rules = Object.entries(headers).map(([name,value])=>`  ${name}: ${value}`).join('\n');
await writeFile(resolve(output,'_headers'),commercial.map(path=>`${path}\n${rules}`).join('\n\n')+'\n');
console.log(`Cloudflare export: ${entries.length} pages for ${origin}`);
