'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { pkr, searchProducts, TYPE_LABEL } from '@/lib/catalog';
import { IconSearch } from './Icons';
import { Photo } from './ProductCard';
import { useStore } from './StoreProvider';

export default function SearchBox() {
  const { products } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const ref = useRef<HTMLFormElement>(null);

  const results = useMemo(() => (q.trim() ? searchProducts(products, q).slice(0, 6) : []), [products, q]);

  useEffect(() => {
    const close = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('touchstart', close, { passive: true });
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('touchstart', close);
    };
  }, []);

  const goSearch = () => {
    if (!q.trim()) return;
    setOpen(false);
    router.push('/search?q=' + encodeURIComponent(q.trim()));
  };
  const goProduct = (id: string) => {
    setOpen(false);
    setQ('');
    router.push('/product/' + id);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'Enter' && active >= 0 && results[active]) {
      e.preventDefault();
      goProduct(results[active].id);
    }
  };

  const show = open && q.trim().length > 0;
  return (
    <form
      ref={ref}
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        goSearch();
      }}
    >
      <label htmlFor="site-search" className="sr-only">
        Search products
      </label>
      <input
        id="site-search"
        type="search"
        placeholder="Search phones, brands, chargers…"
        autoComplete="off"
        role="combobox"
        aria-expanded={show}
        aria-controls="search-suggest"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKey}
      />
      <button type="submit" className="go" aria-label="Search">
        <IconSearch />
      </button>
      {show && (
        <div className="suggest" id="search-suggest" role="listbox">
          {results.length ? (
            <>
              {results.map((p, i) => (
                <button
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  key={p.id}
                  className={'sgi' + (i === active ? ' on' : '')}
                  onClick={() => goProduct(p.id)}
                >
                  <span style={{ width: 44, height: 44, flex: 'none', borderRadius: 8, overflow: 'hidden', background: 'var(--surf)' }}>
                    <Photo src={p.thumbs[0]} alt="" p={p} />
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <span className="t">{p.title}</span>
                    <span className="p">
                      {pkr(p.price)} · {TYPE_LABEL[p.type]}
                    </span>
                  </span>
                </button>
              ))}
              <button type="submit" className="sgi all">
                See all results for “{q.trim()}”
              </button>
            </>
          ) : (
            <div style={{ padding: 16, color: 'var(--mut)' }}>No matching products found.</div>
          )}
        </div>
      )}
    </form>
  );
}
