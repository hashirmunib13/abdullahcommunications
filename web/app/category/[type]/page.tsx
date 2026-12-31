import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CategoryView from '@/components/CategoryView';
import { CATEGORY, isCategory } from '@/lib/catalog';
import { CATEGORY_SEO } from '@/lib/seo';

type Props = {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ brand?: string; acc?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params;
  if (!isCategory(type)) return { title: 'Not found', robots: { index: false, follow: false } };
  const copy = CATEGORY_SEO[type];
  const path = `/category/${type}`;
  return {
    title: CATEGORY[type],
    description: copy.description,
    keywords: copy.keywords,
    alternates: { canonical: path },
    openGraph: { title: CATEGORY[type], description: copy.description, url: path },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { type } = await params;
  const { brand, acc } = await searchParams;
  if (!isCategory(type)) notFound();
  return <CategoryView key={`${type}-${brand || ''}-${acc || ''}`} type={type} brand={brand} acc={acc} />;
}
