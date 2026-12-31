import type { Metadata, Viewport } from 'next';
import Footer from '@/components/Footer';
import Header, { FloatingBits } from '@/components/Header';
import JsonLd from '@/components/JsonLd';
import { StoreProvider } from '@/components/StoreProvider';
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, SITE_TITLE, siteOrigin, storeJsonLd } from '@/lib/seo';
import { getProducts, getSettings } from '@/lib/strapi';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  applicationName: SITE_NAME,
  title: { default: SITE_TITLE, template: '%s | Abdullah Communication' },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'shopping',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: '/',
    images: [{ url: '/logo.png', alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/logo.png'],
  },
  icons: { icon: '/mark.png', apple: '/mark.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#2b2b2b',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  return (
    <html lang="en">
      <body>
        <JsonLd data={storeJsonLd(settings)} />
        <StoreProvider products={products} settings={settings}>
          <Header />
          <main>{children}</main>
          <Footer s={settings} />
          <FloatingBits />
        </StoreProvider>
      </body>
    </html>
  );
}
