import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductView from '@/components/ProductView';
import { pkr } from '@/lib/catalog';
import { getProduct, getProducts } from '@/lib/strapi';

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ id: p.id }));
}
// Products added in Strapi after the build are rendered on first visit.
export const dynamicParams = true;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).id);
  if (!p) return { title: 'Product not found' };
  return {
    title: p.title,
    description: `${p.title} – ${pkr(p.price)} at Abdullah Communication, Lahore.`,
    openGraph: { images: p.images[0] ? [p.images[0]] : ['/logo.png'] },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).id);
  if (!p) notFound();
  return <ProductView key={p.id} p={p} />;
}
