import type { Product, ProductType, Settings } from './types';

export const CATEGORY = {
  phones: 'All Phones',
  used: 'Used Phones',
  box: 'Box Pack Phones',
  acc: 'Accessories & Gadgets',
  offers: 'Limited Time Offers',
  latest: 'Latest Arrivals',
} as const;
export type CategoryKey = keyof typeof CATEGORY;
export const isCategory = (k: string): k is CategoryKey => k in CATEGORY;

export const TYPE_LABEL: Record<ProductType, string> = {
  used: 'Used Phone',
  box: 'Box Pack',
  acc: 'Accessory',
};

/** These lists must match the enumeration values in the Strapi product schema. */
export const OPTIONS = {
  sealUsed: ['Opened', 'Seem Original', 'Company Sealed'],
  sealBox: ['Repacked', 'Company Packed'],
  ram: ['2 GB', '4 GB', '6 GB', '8 GB', '12 GB', '16 GB'],
  storage: ['16 GB', '32 GB', '64 GB', '128 GB', '256 GB', '512 GB', '1 TB', '2 TB'],
  pta: ['PTA Approved', 'Non-PTA'],
  origin: ['Original', 'Copy'],
  accCategories: ['Adapters / Chargers', 'Cables', 'Handsfree', 'AirPods / Earbuds', 'Power Banks', 'Other Gadgets'],
};

export const pkr = (n: number) => 'Rs. ' + Math.round(n).toLocaleString('en-PK');
export const isApple = (p: Product) => (p.brand || '').toLowerCase() === 'apple';
export const isPhone = (p: Product) => p.type !== 'acc';

export const maxQty = (p: Product) =>
  p.type === 'used' ? 1 : p.quantityEnabled ? Math.max(1, p.stock || 1) : 1;

/** Short facts shown as badges on cards and product pages. */
export function facts(p: Product): string[] {
  return [
    isPhone(p) && !isApple(p) ? p.ram && `${p.ram} RAM` : null,
    isPhone(p) ? p.storage : null,
    isPhone(p) ? p.pta : null,
    p.seal,
    p.unlock,
    isApple(p) && p.battery ? `Battery ${p.battery}` : null,
    p.origin,
    p.color,
  ].filter(Boolean) as string[];
}

export function deliveryFee(products: Product[], s: Settings) {
  if (!products.length) return 0;
  return products.some(isPhone) ? s.deliveryPhone : s.deliveryAccessory;
}

export function inCategory(p: Product, key: CategoryKey) {
  switch (key) {
    case 'phones':
      return isPhone(p);
    case 'offers':
      return p.offer;
    case 'latest':
      return true;
    default:
      return p.type === key;
  }
}

export const newestFirst = (a: Product, b: Product) => b.createdAt.localeCompare(a.createdAt);

export const brandsOf = (ps: Product[]) =>
  [...new Set(ps.map((p) => p.brand).filter(Boolean) as string[])].sort();

export interface Filters {
  brands: string[];
  min: string;
  max: string;
  sealUsed: string[];
  sealBox: string[];
  ram: string[];
  storage: string[];
  pta: string[];
  acc: string[];
  origin: string[];
}
export type ListKey = Exclude<keyof Filters, 'min' | 'max'>;

export const EMPTY_FILTERS: Filters = {
  brands: [], min: '', max: '', sealUsed: [], sealBox: [], ram: [], storage: [], pta: [], acc: [], origin: [],
};

export const activeFilterCount = (f: Filters) =>
  (Object.keys(f) as (keyof Filters)[]).reduce(
    (n, k) => n + (Array.isArray(f[k]) ? (f[k] as string[]).length : f[k] ? 1 : 0),
    0,
  );

const has = (list: string[], v?: string) => !list.length || (!!v && list.includes(v));

export function applyFilters(ps: Product[], f: Filters) {
  return ps.filter(
    (p) =>
      has(f.brands, p.brand) &&
      (!f.min || p.price >= Number(f.min)) &&
      (!f.max || p.price <= Number(f.max)) &&
      (p.type !== 'used' || has(f.sealUsed, p.seal)) &&
      (p.type !== 'box' || has(f.sealBox, p.seal)) &&
      // Apple does not publish RAM, so a RAM filter never hides Apple phones.
      (isApple(p) || !isPhone(p) || has(f.ram, p.ram)) &&
      (!isPhone(p) || has(f.storage, p.storage)) &&
      (!isPhone(p) || has(f.pta, p.pta)) &&
      (p.type !== 'acc' || has(f.acc, p.accCategory)) &&
      (p.type !== 'acc' || has(f.origin, p.origin)),
  );
}

export type SortKey = 'new' | 'low' | 'high';
export function sortProducts(ps: Product[], s: SortKey) {
  const r = [...ps];
  if (s === 'low') return r.sort((a, b) => a.price - b.price);
  if (s === 'high') return r.sort((a, b) => b.price - a.price);
  return r.sort(newestFirst);
}

/** Simple ranked search: every word must match somewhere; brand/category hits rank higher. */
export function searchProducts(ps: Product[], q: string) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return ps
    .map((p) => {
      const strong = [p.brand, p.accCategory, CATEGORY[p.type as CategoryKey]].join(' ').toLowerCase();
      const hay = [p.title, p.brand, p.accCategory, TYPE_LABEL[p.type], p.specs, p.color, p.storage, p.ram]
        .join(' ')
        .toLowerCase();
      let score = 0;
      for (const w of words) {
        if (strong.includes(w)) score += 3;
        else if (hay.includes(w)) score += 1;
        else return { p, score: 0 };
      }
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || newestFirst(a.p, b.p))
    .map((x) => x.p);
}

export const PHONE_RE = /^(\+92|0)?3\d{9}$/;
export const cleanPhone = (s: string) => s.replace(/[\s-]/g, '');
