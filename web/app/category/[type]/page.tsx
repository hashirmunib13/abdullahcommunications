import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CategoryView from '@/components/CategoryView';
import { CATEGORY, isCategory } from '@/lib/catalog';

type Props = {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ brand?: string; acc?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params;
  return isCategory(type) ? { title: CATEGORY[type] } : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { type } = await params;
  const { brand, acc } = await searchParams;
  if (!isCategory(type)) notFound();
  return <CategoryView key={`${type}-${brand || ''}-${acc || ''}`} type={type} brand={brand} acc={acc} />;
}
