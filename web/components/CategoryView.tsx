'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  activeFilterCount, applyFilters, brandsOf, CATEGORY, EMPTY_FILTERS, inCategory, OPTIONS, sortProducts,
  type CategoryKey, type Filters, type ListKey, type SortKey,
} from '@/lib/catalog';
import { IconBack, IconClose } from './Icons';
import { ProductGrid } from './ProductCard';
import { useStore } from './StoreProvider';

export default function CategoryView({ type, brand, acc }: { type: CategoryKey; brand?: string; acc?: string }) {
  const { products } = useStore();
  const base = useMemo(() => products.filter((p) => inCategory(p, type)), [products, type]);
  const [f, setF] = useState<Filters>({ ...EMPTY_FILTERS, brands: brand ? [brand] : [], acc: acc ? [acc] : [] });
  const [sort, setSort] = useState<SortKey>('new');
  const [open, setOpen] = useState(false);

  const results = useMemo(() => sortProducts(applyFilters(base, f), sort), [base, f, sort]);
  const active = activeFilterCount(f);
  const brands = brandsOf(base);
  const toggle = (k: ListKey, v: string) =>
    setF((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));
  const onlyBrand = (b: string | null) => setF((s) => ({ ...s, brands: b ? [b] : [] }));

  return (
    <div className="wrap">
      <Link href="/" className="back">
        <IconBack className="" /> Home
      </Link>
      <h1 style={{ marginTop: 4 }}>{CATEGORY[type]}</h1>

      {brands.length > 1 && (
        <div className="subnav" aria-label="Quick brand filter">
          <button className={!f.brands.length ? 'on' : ''} aria-pressed={!f.brands.length} onClick={() => onlyBrand(null)}>
            All
          </button>
          {brands.map((b) => (
            <button key={b} className={f.brands.length === 1 && f.brands[0] === b ? 'on' : ''} aria-pressed={f.brands.length === 1 && f.brands[0] === b} onClick={() => onlyBrand(b)}>
              {b}
            </button>
          ))}
        </div>
      )}

      <div className="toolbar">
        <button className="btn ghost sm" onClick={() => setOpen(true)}>
          Filters{active ? ` (${active})` : ''}
        </button>
        <label className="sr-only" htmlFor="sort">Sort by</label>
        <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
          <option value="new">Newest first</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
        <span className="found">{results.length} found</span>
      </div>

      <ProductGrid
        products={results}
        empty={
          <>
            <p>{type === 'offers' && !active ? 'No offers running right now. Check back soon!' : 'No products match your filters.'}</p>
            {active > 0 && <button className="btn" onClick={() => setF(EMPTY_FILTERS)}>Reset filters</button>}
          </>
        }
      />

      {open && (
        <FilterSheet type={type} f={f} setF={setF} toggle={toggle} brands={brands} accCats={[...new Set(base.map((p) => p.accCategory).filter(Boolean) as string[])]} count={results.length} close={() => setOpen(false)} />
      )}
    </div>
  );
}

function Opts({ k, opts, f, toggle }: { k: ListKey; opts: string[]; f: Filters; toggle: (k: ListKey, v: string) => void }) {
  return (
    <div>
      {opts.map((o) => (
        <label className="opt" key={o}>
          <input type="checkbox" checked={f[k].includes(o)} onChange={() => toggle(k, o)} />
          <span>{o}</span>
        </label>
      ))}
    </div>
  );
}

function FilterSheet({
  type, f, setF, toggle, brands, accCats, count, close,
}: {
  type: CategoryKey; f: Filters; setF: React.Dispatch<React.SetStateAction<Filters>>; toggle: (k: ListKey, v: string) => void;
  brands: string[]; accCats: string[]; count: number; close: () => void;
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  }, [close]);

  const showPhones = type !== 'acc';
  const showAcc = type === 'acc' || type === 'offers' || type === 'latest';
  const badRange = f.min && f.max && Number(f.min) > Number(f.max);

  return (
    <>
      <div className="overlay" onClick={close} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Filters">
        <div className="sb">
          <div className="sheethead">
            <h2>Filters</h2>
            <button className="iconbtn" aria-label="Close filters" onClick={close}>
              <IconClose />
            </button>
          </div>

          {brands.length > 0 && (
            <div className="fg"><b>Brand</b><Opts k="brands" opts={brands} f={f} toggle={toggle} /></div>
          )}

          <div className="fg">
            <b>Price (Rs.)</b>
            <div className="pair">
              <input className="input" type="number" min={0} inputMode="numeric" placeholder="Min" aria-label="Minimum price" value={f.min} onChange={(e) => setF((s) => ({ ...s, min: e.target.value }))} />
              <input className="input" type="number" min={0} inputMode="numeric" placeholder="Max" aria-label="Maximum price" value={f.max} onChange={(e) => setF((s) => ({ ...s, max: e.target.value }))} />
            </div>
            {badRange && <div className="err">Minimum is higher than maximum.</div>}
          </div>

          {showPhones && (
            <>
              {type !== 'box' && (
                <div className="fg"><b>Condition (used phones)</b><Opts k="sealUsed" opts={OPTIONS.sealUsed} f={f} toggle={toggle} /></div>
              )}
              {type !== 'used' && (
                <div className="fg"><b>Box status (box pack)</b><Opts k="sealBox" opts={OPTIONS.sealBox} f={f} toggle={toggle} /></div>
              )}
              <div className="fg"><b>PTA status</b><Opts k="pta" opts={OPTIONS.pta} f={f} toggle={toggle} /></div>
              <div className="fg"><b>Storage</b><Opts k="storage" opts={OPTIONS.storage} f={f} toggle={toggle} /></div>
              <div className="fg">
                <b>RAM</b>
                <p className="hint">Apple doesn’t list RAM, so iPhones always stay in the results.</p>
                <Opts k="ram" opts={OPTIONS.ram} f={f} toggle={toggle} />
              </div>
            </>
          )}

          {showAcc && accCats.length > 0 && (
            <div className="fg"><b>Accessory type</b><Opts k="acc" opts={accCats} f={f} toggle={toggle} /></div>
          )}
          {showAcc && (
            <div className="fg"><b>Original / Copy</b><Opts k="origin" opts={OPTIONS.origin} f={f} toggle={toggle} /></div>
          )}
        </div>
        <div className="sf">
          <button className="btn ghost" onClick={() => setF(EMPTY_FILTERS)}>Clear all</button>
          <button className="btn" onClick={close}>Show {count} results</button>
        </div>
      </div>
    </>
  );
}
