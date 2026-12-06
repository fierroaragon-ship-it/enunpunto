import { render } from './page.mjs';
import { getOrigin, getRecipient, pageHeaders } from './config.mjs';

export function commercialPage(lang) {
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const origin = getOrigin(process.env.ENUNPUNTO_SITE_ORIGIN || process.env.NEXT_PUBLIC_SITE_URL || (production ? `https://${production}` : ''));
  const email = getRecipient(process.env.ENUNPUNTO_CONTACT_EMAIL || process.env.CONTACT_EMAIL);
  return new Response(render(lang, origin, email), {
    headers: { ...pageHeaders, 'Content-Type': 'text/html; charset=utf-8' }
  });
}
