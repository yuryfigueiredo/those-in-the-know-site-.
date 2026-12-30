import type { Metadata } from 'next';
import { Archivo, Instrument_Serif, IBM_Plex_Mono } from 'next/font/google';
import VercelAnalytics from '@/components/VercelAnalytics';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
});

const instrument = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://those-in-the-know-site.vercel.app'),
  alternates: {
    canonical: './',
  },
  title: 'Those in the Know — conceitual luxury',
  description:
    'Arte vestível em algodão peruano. Drop 01. Rio de Janeiro. if you know, you know.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${archivo.variable} ${instrument.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Organization',
                  name: 'Those in the Know',
                  url: 'https://those-in-the-know-site.vercel.app',
                },
                {
                  '@type': 'WebSite',
                  name: 'Those in the Know',
                  url: 'https://those-in-the-know-site.vercel.app',
                  inLanguage: 'pt-BR',
                },
              ],
            }),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem('titk_intro_v1')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.intro='done'}catch(e){}`,
          }}
        />
        {children}
        <VercelAnalytics />
      </body>
    </html>
  );
}