import type { MetadataRoute } from 'next';
import { CATEGORY } from '@/lib/catalog';
import { siteOrigin } from '@/lib/seo';
import { getProducts } from '@/lib/strapi';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  const products = await getProducts();
  const categories = (Object.keys(CATEGORY) as (keyof typeof CATEGORY)[]).map((type) => ({
    url: `${origin}/category/${type}`,
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));

  return [
    { url: origin, changeFrequency: 'daily', priority: 1 },
    ...categories,
    { url: `${origin}/compare`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${origin}/terms`, changeFrequency: 'yearly', priority: 0.2 },
    ...products.map((p) => ({
      url: `${origin}/product/${p.id}`,
      lastModified: p.createdAt,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ];
}
