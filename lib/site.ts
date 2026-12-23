// Public base URL of the site. On Vercel it comes from the production domain;
// set NEXT_PUBLIC_SITE_URL to override it (for example, with a custom domain).
const host = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = host
  ? host.startsWith('http')
    ? host
    : `https://${host}`
  : 'http://localhost:3000';

export const SITE_NAME = 'El Consejo';
export const SITE_TAGLINE = 'Encontrá la verdad ahora';
export const SITE_DESCRIPTION =
  'Encontrá la verdad ahora. Hacé una pregunta de sí o no y Sócrates, Nietzsche, Marco Aurelio, Confucio y Freud votan y explican su respuesta.';
