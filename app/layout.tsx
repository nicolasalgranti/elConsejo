import type { Metadata } from 'next';
import { GoogleAnalytics } from '@next/third-parties/google';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from '@/lib/site';
import './globals.css';

// Google Analytics turns on only when this is set (in Vercel: Settings → Environment Variables).
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

const title = `${SITE_NAME}: ${SITE_TAGLINE}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ['filosofía', 'preguntas de sí o no', 'Sócrates', 'Nietzsche', 'Marco Aurelio', 'Confucio', 'Freud', 'decisiones'],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: SITE_NAME,
    title,
    description: SITE_DESCRIPTION,
    locale: 'es_AR',
  },
  twitter: { card: 'summary_large_image', title, description: SITE_DESCRIPTION },
  robots: { index: true, follow: true },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: 'es',
  applicationCategory: 'EntertainmentApplication',
  operatingSystem: 'Any',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
      {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
    </html>
  );
}
