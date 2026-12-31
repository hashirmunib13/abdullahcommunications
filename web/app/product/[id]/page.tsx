import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import ProductView from '@/components/ProductView';
import { productDescription, productJsonLd, productKeywords } from '@/lib/seo';
import { getProduct, getProducts } from '@/lib/strapi';

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ id: p.id }));
}
// Products added in Strapi after the build are rendered on first visit.
export const dynamicParams = true;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).id);
  if (!p) return { title: 'Product not found', robots: { index: false, follow: false } };
  const description = productDescription(p);
  const path = `/product/${p.id}`;
  return {
    title: p.title,
    description,
    keywords: productKeywords(p),
    alternates: { canonical: path },
    openGraph: {
      title: p.title,
      description,
      url: path,
      images: p.images[0] ? [p.images[0]] : ['/logo.png'],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).id);
  if (!p) notFound();
  return (
    <>
      <JsonLd data={productJsonLd(p)} />
      <ProductView key={p.id} p={p} />
    </>
  );
}
