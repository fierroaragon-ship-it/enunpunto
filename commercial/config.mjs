export function getOrigin(value) {
  if (!value) return '';
  const url = new URL(value);
  if (!/^https?:\/\/[a-z0-9.:[\]-]+$/i.test(url.origin)) throw new Error('Invalid site origin');
  return url.origin;
}

export function getRecipient(value) {
  return value && /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(value) ? value : '';
}

export const pageHeaders = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer'
};
