'use client';

import Link from 'next/link';
import { facts, maxQty, pkr, TYPE_LABEL } from '@/lib/catalog';
import type { Product } from '@/lib/types';
import { IconHeadphones, IconPhone } from './Icons';
import { useStore } from './StoreProvider';

export function Photo({ src, alt, p }: { src?: string; alt: string; p?: Product }) {
  return (
    <div className="photo">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" decoding="async" />
      ) : p?.type === 'acc' ? (
        <IconHeadphones />
      ) : (
        <IconPhone />
      )}
    </div>
  );
}

export function FactChips({ p, limit }: { p: Product; limit?: number }) {
  const f = facts(p);
  return (
    <div className="chips">
      {f.slice(0, limit ?? f.length).map((x) => (
        <span className="chiptag" key={x}>
          {x}
        </span>
      ))}
    </div>
  );
}

export function AddButton({ p, qty = 1, className = 'btn' }: { p: Product; qty?: number; className?: string }) {
  const { add, inCart } = useStore();
  const full = inCart(p.id) && maxQty(p) === 1;
  return (
    <button
      className={className + (full ? ' added' : '')}
      disabled={full}
      onClick={() => add(p, qty)}
      aria-label={full ? `${p.title} is in your cart` : `Add ${p.title} to cart`}
    >
      {full ? 'In Cart ✓' : 'Add to Cart'}
    </button>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const href = `/product/${p.id}`;
  return (
    <article className="card">
      <Link href={href} className="pic" aria-label={p.title}>
        {p.offer && <span className="tag">Offer</span>}
        <span className="tag type">{TYPE_LABEL[p.type]}</span>
        <Photo src={p.thumbs[0]} alt="" p={p} />
      </Link>
      <div className="body">
        <Link href={href} className="title">
          {p.title}
        </Link>
        <div className="price">{pkr(p.price)}</div>
        <FactChips p={p} limit={3} />
        <AddButton p={p} />
      </div>
    </article>
  );
}

export function ProductGrid({ products, empty }: { products: Product[]; empty?: React.ReactNode }) {
  if (!products.length) return <div className="empty">{empty || <p>No products here yet. Please check back soon.</p>}</div>;
  return (
    <div className="grid">
      {products.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </div>
  );
}
