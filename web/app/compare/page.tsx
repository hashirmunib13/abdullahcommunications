'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { AddButton, Photo } from '@/components/ProductCard';
import { FactTable, ProductInfo } from '@/components/ProductInfo';
import { useStore } from '@/components/StoreProvider';
import { isPhone, newestFirst, pkr, searchProducts } from '@/lib/catalog';
import type { Product } from '@/lib/types';

function useColumns() {
  const [n, setN] = useState(2);
  useEffect(() => {
    const m = window.matchMedia('(min-width: 900px)');
    const set = () => setN(m.matches ? 3 : 2);
    set();
    m.addEventListener('change', set);
    return () => m.removeEventListener('change', set);
  }, []);
  return n;
}

export default function ComparePage() {
  const { products } = useStore();
  const phones = useMemo(() => products.filter(isPhone).sort(newestFirst), [products]);
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null]);
  const n = useColumns();
  const set = (i: number, v: string | null) => setSlots((s) => s.map((x, j) => (j === i ? v : x)));

  return (
    <div className="wrap">
      <h1>Compare Phones</h1>
      <p style={{ color: 'var(--mut)', marginTop: -6 }}>Pick {n} phones to see them side by side.</p>
      <div className="cmp" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {slots.slice(0, n).map((id, i) => (
          <Slot key={i} p={phones.find((x) => x.id === id)} phones={phones} pick={(v) => set(i, v)} clearSlot={() => set(i, null)} />
        ))}
      </div>
    </div>
  );
}

function Slot({ p, phones, pick, clearSlot }: { p?: Product; phones: Product[]; pick: (id: string) => void; clearSlot: () => void }) {
  const [q, setQ] = useState('');
  if (!p) {
    const list = (q.trim() ? searchProducts(phones, q) : phones).slice(0, 6);
    return (
      <div className="slot">
        <b>Choose a phone</b>
        <input className="input" placeholder="Search phones…" aria-label="Search phones to compare" value={q} onChange={(e) => setQ(e.target.value)} />
        {list.length ? (
          list.map((x) => (
            <button key={x.id} className="sgi" onClick={() => pick(x.id)}>
              <span style={{ width: 40, height: 40, flex: 'none', borderRadius: 8, overflow: 'hidden', background: 'var(--surf)' }}>
                <Photo src={x.thumbs[0]} alt="" p={x} />
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <span className="t">{x.title}</span>
                <span className="p">{pkr(x.price)}</span>
              </span>
            </button>
          ))
        ) : (
          <p style={{ color: 'var(--mut)' }}>No matching phones.</p>
        )}
      </div>
    );
  }
  return (
    <div className="slot">
      <button className="btn ghost sm block" onClick={clearSlot}>Change phone</button>
      <Link href={`/product/${p.id}`} className="pic" style={{ display: 'block' }}>
        <Photo src={p.thumbs[0]} alt={p.title} p={p} />
      </Link>
      <Link href={`/product/${p.id}`} className="title">{p.title}</Link>
      <div className="price" style={{ margin: '4px 0 8px' }}>{pkr(p.price)}</div>
      <AddButton p={p} className="btn sm block" />
      <FactTable p={p} />
      <ProductInfo p={p} />
    </div>
  );
}
