import Link from 'next/link';
import { ProductGrid } from '@/components/ProductCard';
import { searchProducts } from '@/lib/catalog';
import { getProducts } from '@/lib/strapi';

export const metadata = { title: 'Search', robots: { index: false, follow: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q || '').trim();
  const results = q ? searchProducts(await getProducts(), q) : [];
  return (
    <div className="wrap">
      <h1>{q ? <>Results for “{q}”</> : 'Search'}</h1>
      {q && <p style={{ color: 'var(--mut)', marginTop: -6 }}>{results.length} product{results.length === 1 ? '' : 's'} found</p>}
      <ProductGrid
        products={results}
        empty={
          <>
            <p>{q ? 'Nothing matched your search. Try a brand name like “Samsung” or “iPhone”.' : 'Type in the search box above to find a product.'}</p>
            <Link href="/category/latest" className="btn">Browse all products</Link>
          </>
        }
      />
    </div>
  );
}
