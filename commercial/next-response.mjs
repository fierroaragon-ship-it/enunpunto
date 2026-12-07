import { careDestination, pageForSlug } from './navigation.mjs';
import { render } from './page.mjs';
import { getOrigin, getRecipient, pageHeaders } from './config.mjs';

export function commercialPage(lang, page = 'home') {
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const origin = getOrigin(process.env.ENUNPUNTO_SITE_ORIGIN || process.env.NEXT_PUBLIC_SITE_URL || (production ? `https://${production}` : ''));
  const email = getRecipient(process.env.ENUNPUNTO_CONTACT_EMAIL || process.env.CONTACT_EMAIL);
  return new Response(render(lang, origin, email, page), {
    headers: { ...pageHeaders, 'Content-Type': 'text/html; charset=utf-8' }
  });
}

export async function localizedSection(lang, context, request) {
  const { section } = await context.params;
  const key = pageForSlug(lang, section);
  if (key === 'care') {
    const location = new URL(careDestination(lang),request.url);
    location.search = new URL(request.url).search;
    return Response.redirect(location,308);
  }
  return key ? commercialPage(lang, key) : new Response(null, { status: 404 });
}
