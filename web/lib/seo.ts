import type { CategoryKey } from './catalog';
import { TYPE_LABEL, pkr } from './catalog';
import type { Product, Settings } from './types';

export const SITE_NAME = 'Abdullah Communication';

export const SITE_TITLE = 'Abdullah Communication – Mobile Phones & Accessories, Lahore';

export const SITE_DESCRIPTION =
  'Shop checked used phones, box pack mobiles and accessories in Lahore. PTA approved and non-PTA. Order online — Abdullah Communication confirms by phone.';

/** Shared search terms for the shop. Page metadata can add more specific ones. */
export const SITE_KEYWORDS = [
  'Abdullah Communication',
  'mobile shop Lahore',
  'used phones Lahore',
  'second hand mobiles Lahore',
  'box pack phones',
  'PTA approved phones',
  'non PTA phones',
  'buy iPhone Lahore',
  'Samsung phones Lahore',
  'mobile accessories Lahore',
  'chargers and earbuds Lahore',
  'Marhaba Tower Karim Block',
];

export const CATEGORY_SEO: Record<CategoryKey, { description: string; keywords: string[] }> = {
  phones: {
    description:
      'Used and box pack mobile phones in Lahore. PTA approved and non-PTA iPhone, Samsung, Oppo, Infinix and more at Abdullah Communication.',
    keywords: ['mobile phones Lahore', 'buy phones Lahore', 'used and box pack phones', 'PTA approved mobiles'],
  },
  used: {
    description:
      'Checked used phones in Lahore. Battery, PTA status and condition listed on every device. Order online and we confirm by phone.',
    keywords: ['used phones Lahore', 'second hand iPhone Lahore', 'used Samsung Lahore', 'checked used mobiles'],
  },
  box: {
    description:
      'Box pack phones in Lahore — company packed and repacked sets with PTA status shown. Order online from Abdullah Communication.',
    keywords: ['box pack phones Lahore', 'new mobiles Lahore', 'company packed phones', 'PTA box pack'],
  },
  acc: {
    description:
      'Phone accessories in Lahore: chargers, cables, handsfree, earbuds and power banks. Original and copy options, delivered after a phone confirmation.',
    keywords: ['mobile accessories Lahore', 'phone chargers Lahore', 'earbuds Lahore', 'power banks Lahore'],
  },
  offers: {
    description:
      'Limited time offers on used phones, box pack phones and accessories at Abdullah Communication, Lahore.',
    keywords: ['phone offers Lahore', 'discount mobiles Lahore', 'cheap used phones'],
  },
  latest: {
    description:
      'Latest arrivals at Abdullah Communication: newly listed used phones, box pack phones and accessories in Lahore.',
    keywords: ['new phones Lahore', 'latest mobiles Lahore', 'just arrived phones'],
  },
};

export function siteOrigin() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
}

export function productDescription(p: Product) {
  const bits = [p.brand, TYPE_LABEL[p.type], p.storage, p.ram, p.pta, p.color].filter(Boolean);
  const text = `${p.title} for ${pkr(p.price)} at Abdullah Communication, Lahore. ${bits.join(' · ')}.`;
  return text.length <= 160 ? text : `${text.slice(0, 157).replace(/\s+\S*$/, '')}…`;
}

export function productKeywords(p: Product) {
  return [p.brand, p.title, TYPE_LABEL[p.type], p.pta, p.accCategory, 'Lahore', SITE_NAME].filter(Boolean) as string[];
}

export function storeJsonLd(s: Settings) {
  const origin = siteOrigin();
  const sameAs = [s.instagram, s.facebook, s.tiktok, s.mapsUrl].filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'MobilePhoneStore',
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: origin,
    image: `${origin}/logo.png`,
    telephone: s.phone || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: s.address,
      addressLocality: 'Lahore',
      addressCountry: 'PK',
    },
    areaServed: { '@type': 'City', name: 'Lahore' },
    sameAs,
  };
}

export function productJsonLd(p: Product) {
  const origin = siteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.title,
    description: productDescription(p),
    image: p.images.length ? p.images : [`${origin}/logo.png`],
    sku: p.id,
    brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined,
    color: p.color,
    offers: {
      '@type': 'Offer',
      url: `${origin}/product/${p.id}`,
      priceCurrency: 'PKR',
      price: p.price,
      availability: 'https://schema.org/InStock',
      itemCondition:
        p.type === 'used' ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition',
      seller: { '@type': 'MobilePhoneStore', name: SITE_NAME },
    },
  };
}
