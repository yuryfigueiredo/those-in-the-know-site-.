export const CHECKOUT_URL = 'https://reserva.ink/thoseintheknow';

export const INSTAGRAM_URL = 'https://instagram.com/usethoseintheknow';

export function acquireUrl(utmContent: string): string {
  const url = new URL(CHECKOUT_URL);
  url.searchParams.set('utm_source', 'site');
  url.searchParams.set('utm_campaign', 'drop01');
  url.searchParams.set('utm_content', utmContent);
  return url.toString();
}