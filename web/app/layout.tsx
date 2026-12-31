import type { Metadata, Viewport } from 'next';
import Footer from '@/components/Footer';
import Header, { FloatingBits } from '@/components/Header';
import { StoreProvider } from '@/components/StoreProvider';
import { getProducts, getSettings } from '@/lib/strapi';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Abdullah Communication – Mobile Phones & Accessories, Lahore', template: '%s | Abdullah Communication' },
  description: 'Used phones, box pack phones and accessories in Lahore. Order online, we confirm by phone.',
  openGraph: { siteName: 'Abdullah Communication', images: ['/logo.png'], locale: 'en_PK', type: 'website' },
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
