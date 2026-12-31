import 'server-only';
import { cache } from 'react';
import { DEFAULT_SETTINGS, DEMO_PRODUCTS } from './demo';
import type { Product, ProductType, Settings } from './types';

/**
 * Strapi v5 REST client.
 * - STRAPI_URL        e.g. https://cms.abdullahcommunication.pk  (leave empty for demo mode)
 * - STRAPI_API_TOKEN  server-only token: read Product/Store Setting, create Order
 */
const BASE = (process.env.STRAPI_URL || '').replace(/\/$/, '');
const TOKEN = process.env.STRAPI_API_TOKEN || '';
export const strapiEnabled = !!BASE;

/** All catalogue fetches share this tag so a Strapi webhook can refresh them instantly. */
export const STRAPI_TAG = 'strapi';
const REVALIDATE_SECONDS = 60;

function headers(json = false): HeadersInit {
  const h: Record<string, string> = {};
  if (TOKEN) h.Authorization = `Bearer ${TOKEN}`;
  if (json) h['Content-Type'] = 'application/json';
  return h;
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(BASE + path, {
    headers: headers(),
    next: { revalidate: REVALIDATE_SECONDS, tags: [STRAPI_TAG] },
  });
  if (!res.ok) throw new Error(`Strapi ${res.status} on ${path}`);
  return res.json() as Promise<T>;
}

const media = (url?: string) => (!url ? '' : url.startsWith('http') ? url : BASE + url);
const lines = (s?: string | null) =>
  (s || '')
    .split('\n')
    .map((l) => l.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
/** Strapi enum values can't start with a digit, so sizes are stored as gb128 / tb1 and shown as "128 GB". */
const size = (v?: string) => {
  const m = /^(gb|tb)(\d+)$/i.exec(v || '');
  return m ? `${m[2]} ${m[1].toUpperCase()}` : opt(v);
};
const opt = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

/* ---------- Strapi response shapes (only the fields we use) ---------- */
interface StrapiMedia {
  url: string;
  formats?: Record<string, { url: string }>;
}
interface StrapiProduct {
  documentId: string;
  title: string;
  type: ProductType;
  brand?: string;
  price: number;
  ram?: string;
  storage?: string;
  pta?: string;
  seal?: string;
  unlock?: string;
  battery?: string;
  color?: string;
  origin?: string;
  accessoryCategory?: string;
  limitedOffer?: boolean;
  quantityEnabled?: boolean;
  stock?: number;
  whatsGreat?: string;
  thingsToNote?: string;
  specifications?: string;
  verdict?: string;
  images?: StrapiMedia[] | null;
  createdAt: string;
  publishedAt?: string;
}
interface StrapiList<T> {
  data: T[];
  meta: { pagination: { page: number; pageCount: number } };
}

export function mapProduct(s: StrapiProduct): Product {
  const imgs = s.images || [];
  return {
    id: s.documentId,
    type: s.type,
    title: s.title,
    brand: opt(s.brand),
    price: Number(s.price) || 0,
    ram: size(s.ram),
    storage: size(s.storage),
    pta: opt(s.pta),
    seal: opt(s.seal),
    unlock: opt(s.unlock),
    battery: opt(s.battery),
    color: opt(s.color),
    origin: opt(s.origin),
    accCategory: opt(s.accessoryCategory),
    offer: !!s.limitedOffer,
    quantityEnabled: !!s.quantityEnabled,
    stock: Math.max(0, Number(s.stock ?? 1)),
    createdAt: s.publishedAt || s.createdAt,
    images: imgs.map((m) => media(m.formats?.large?.url || m.url)),
    thumbs: imgs.map((m) => media(m.formats?.small?.url || m.formats?.thumbnail?.url || m.url)),
    great: lines(s.whatsGreat),
    notes: lines(s.thingsToNote),
    specs: opt(s.specifications),
    verdict: opt(s.verdict),
  };
}

/** Every published product (Strapi only returns published entries by default). */
export const getProducts = cache(async (): Promise<Product[]> => {
  if (!strapiEnabled) return DEMO_PRODUCTS;
  const out: Product[] = [];
  for (let page = 1; ; page++) {
    const r = await get<StrapiList<StrapiProduct>>(
      `/api/products?populate=images&sort=createdAt:desc&pagination[page]=${page}&pagination[pageSize]=100`,
    );
    out.push(...r.data.map(mapProduct));
    if (page >= r.meta.pagination.pageCount) break;
  }
  // Sold-out stock-tracked items are hidden from the shop.
  return out.filter((p) => !(p.quantityEnabled && p.stock <= 0));
});

export const getProduct = async (id: string) => (await getProducts()).find((p) => p.id === id);

export const getSettings = cache(async (): Promise<Settings> => {
  if (!strapiEnabled) return DEFAULT_SETTINGS;
  try {
    const r = await get<{ data: Partial<Settings> | null }>('/api/store-setting');
    const d = r.data || {};
    const merged = { ...DEFAULT_SETTINGS };
    for (const k of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) {
      const v = d[k];
      if (v !== undefined && v !== null && v !== '') (merged as Record<string, unknown>)[k] = v;
    }
    return merged;
  } catch {
    // The single type may not be created yet – fall back to defaults rather than breaking the site.
    return DEFAULT_SETTINGS;
  }
});

export async function createOrder(data: Record<string, unknown>) {
  const res = await fetch(BASE + '/api/orders', {
    method: 'POST',
    headers: headers(true),
    body: JSON.stringify({ data }),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Strapi ${res.status}: ${await res.text()}`);
  return res.json();
}
