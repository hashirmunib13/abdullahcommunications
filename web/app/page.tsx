import type { Metadata } from 'next';
import Link from 'next/link';
import { IconBox, IconCompare, IconHeadphones, IconPhone, IconTag, IconUsed } from '@/components/Icons';
import { ProductGrid } from '@/components/ProductCard';
import { newestFirst } from '@/lib/catalog';
import { getProducts } from '@/lib/strapi';
import type { Product } from '@/lib/types';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const TILES = [
  { href: '/category/phones', label: 'All Phones', icon: <IconPhone /> },
  { href: '/category/used', label: 'Used Phones', icon: <IconUsed /> },
  { href: '/category/box', label: 'Box Pack', icon: <IconBox /> },
  { href: '/category/acc', label: 'Accessories', icon: <IconHeadphones /> },
  { href: '/category/offers', label: 'Offers', icon: <IconTag /> },
  { href: '/compare', label: 'Compare', icon: <IconCompare /> },
];

function Section({ title, href, items, empty }: { title: string; href: string; items: Product[]; empty?: string }) {
  return (
    <section className="sec">
      <div className="sh">
        <h2>{title}</h2>
        {items.length > 0 && (
          <Link href={href} className="link">
            View all
          </Link>
        )}
      </div>
      <ProductGrid products={items.slice(0, 4)} empty={empty ? <p>{empty}</p> : undefined} />
    </section>
  );
}

export default async function Home() {
  const all = [...(await getProducts())].sort(newestFirst);
  const of = (t: Product['type']) => all.filter((p) => p.type === t);
  const offers = all.filter((p) => p.offer);

  return (
    <div className="wrap">
      <section className="hero">
        <h1>
          Trusted phones at <em>fair prices</em> in Lahore.
        </h1>
        <p>Checked used phones, box pack phones and accessories. Order online — we call to confirm and send you a video of the exact device.</p>
        <div className="row">
          <Link href="/category/phones" className="btn">
            Shop Phones
          </Link>
          <Link href="/category/acc" className="btn ghost" style={{ background: 'transparent', color: '#fff', borderColor: '#fff' }}>
            Accessories
          </Link>
        </div>
      </section>

      <nav className="cats" aria-label="Shop by category">
        {TILES.map((t) => (
          <Link key={t.href} href={t.href} className="cat">
            <span className="ico">{t.icon}</span>
            {t.label}
          </Link>
        ))}
      </nav>

      {offers.length > 0 && <Section title="Limited Time Offers" href="/category/offers" items={offers} />}
      <Section title="Latest Arrivals" href="/category/latest" items={all} />
      <Section title="Used Phones" href="/category/used" items={of('used')} />
      <Section title="Box Pack Phones" href="/category/box" items={of('box')} />
      <Section title="Accessories & Gadgets" href="/category/acc" items={of('acc')} />
    </div>
  );
}
