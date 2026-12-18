import { createHash } from "node:crypto";
import { documents, legalPage } from "../commercial/legal.mjs";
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
for (const page of Object.keys(slugs.en).filter(key => key !== 'home' && key !== 'propertyCare' && key !== 'seniorSafeHomes')) {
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
  ['/'+slugs.en.seniorSafeHomes,pathForPage('en','senior'),301],
  ['/es/'+slugs.es.seniorSafeHomes,pathForPage('es','senior'),301],
  ['/es','/'],
  ['/index.html','/'],
  ...Object.keys(homes).map(lang => [pathForPage(lang,'care'),careDestination(lang)]),
  [`/${slugs.en.propertyCare}`,careDestination('en')],
  [`/es/${slugs.es.propertyCare}`,careDestination('es')]
];
await writeFile(resolve(output,'_redirects'),redirects.map(([from,to,status=308])=>`${from} ${to} ${status}`).join('\n')+'\n');

for(const slug of Object.keys(documents)){
  await writeFile(resolve(output,slug+'.html'),legalPage(slug,origin));
  commercial.push('/'+slug);
}
const common = {
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'strict-origin-when-cross-origin',
  'X-Frame-Options':'DENY',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security':'max-age=31536000; includeSubDomains'
};
const blocks=['/*\n'+Object.entries(common).map(([k,v])=>'  '+k+': '+v).join('\n'),
  'https://enunpunto-a52.pages.dev/*\n  X-Robots-Tag: noindex'];
for(const path of new Set([...commercial,...entries.map(e=>e.path)])){
  const file=resolve(output,path==='/'?'index.html':'.'+path+'.html');
  const html=await readFile(file,'utf8');
  // Change the old HTML ETag once so cached clients also receive the new policy.
  await writeFile(file,html+'\n');
  const hashes=Array.from(html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g),
    m=>!m[1]?"":"'sha256-"+createHash('sha256').update(m[1]).digest('base64')+"'");
  const legacy=!commercial.includes(path);
  const challenge=html.includes('cf-turnstile')?' https://challenges.cloudflare.com':'';
  const csp=pageHeaders['Content-Security-Policy']
    .replace("script-src 'self'", "script-src 'self'"+challenge+' '+hashes.join(' '))
    .replace("connect-src 'none'", "connect-src 'self'"+challenge)
    .replace("style-src 'self'", "img-src 'self' data: blob:; frame-src 'self'"+challenge+"; style-src 'self'"+(legacy?" 'unsafe-inline'":""));
  if(csp.length>1900)throw new Error('CSP exceeds header limit for '+path);
  // Zaraz injects a per-response nonce. A 304 can leave cached HTML with a different CSP.
  blocks.push(path+'\n  Content-Security-Policy: '+csp+'\n  Cache-Control: no-store, no-transform');
}
await writeFile(resolve(output,'_headers'),blocks.join('\n\n')+'\n');
console.log(`Cloudflare export: ${entries.length} pages for ${origin}`);
