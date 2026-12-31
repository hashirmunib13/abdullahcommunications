'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { brandsOf, CATEGORY, type CategoryKey } from '@/lib/catalog';
import { IconCart, IconChevron, IconClose, IconMenu, IconWhatsApp } from './Icons';
import SearchBox from './SearchBox';
import { useStore } from './StoreProvider';

export default function Header() {
  const { count, settings } = useStore();
  const [menu, setMenu] = useState(false);
  const path = usePathname();
  useEffect(() => setMenu(false), [path]);

  return (
    <>
      <div className="topbar">
        <div className="wrap">
          <span>Used &amp; box pack phones · Accessories · Karim Block, Lahore</span>
          {settings.phone ? <a href={`tel:${settings.phone}`}>Call {settings.phone}</a> : <a href={settings.mapsUrl} target="_blank" rel="noopener">Directions</a>}
        </div>
      </div>
      <header className="site">
        <div className="wrap hd">
          <button className="iconbtn" aria-label="Open menu" onClick={() => setMenu(true)}>
            <IconMenu />
          </button>
          <Link href="/" className="brandlink" aria-label="Abdullah Communication – home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mark.png" alt="" width={58} height={38} />
            <span className="wordmark">
              <b>ABDULLAH COMMUNICATION</b>
              <small>Mobile Phones &amp; Accessories</small>
            </span>
          </Link>
          <Link href="/cart" className="iconbtn cartbtn" aria-label={`Cart, ${count} items`}>
            <IconCart />
            {count > 0 && <span className="count">{count}</span>}
          </Link>
          <Suspense fallback={<div className="search" />}>
            <SearchBox />
          </Suspense>
        </div>
      </header>
      {menu && <NavDrawer close={() => setMenu(false)} />}
    </>
  );
}

function NavDrawer({ close }: { close: () => void }) {
  const { products } = useStore();
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  }, [close]);

  const group = (key: CategoryKey, subs: { label: string; q: string }[]) => (
    <div key={key}>
      <div className="navrow">
        <Link href={`/category/${key}`}>{CATEGORY[key]}</Link>
        {subs.length > 0 && (
          <button className="ex" aria-expanded={open === key} aria-label={`Show ${CATEGORY[key]} options`} onClick={() => setOpen(open === key ? null : key)}>
            <IconChevron open={open === key} />
          </button>
        )}
      </div>
      {open === key && (
        <div className="navsub">
          {subs.map((s) => (
            <Link key={s.label} href={`/category/${key}?${s.q}`}>
              {s.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
  const brands = (list: typeof products) => brandsOf(list).map((b) => ({ label: b, q: 'brand=' + encodeURIComponent(b) }));
  const accCats = [...new Set(products.filter((p) => p.type === 'acc').map((p) => p.accCategory).filter(Boolean) as string[])];

  return (
    <>
      <div className="overlay" onClick={close} />
      <aside className="drawer" aria-label="Main menu">
        <div className="dh">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mark.png" alt="Abdullah Communication" />
          <button className="iconbtn" style={{ background: 'transparent', borderColor: '#555', color: '#fff' }} aria-label="Close menu" onClick={close}>
            <IconClose />
          </button>
        </div>
        <nav>
          <div className="navrow"><Link href="/">Home</Link></div>
          {group('used', brands(products.filter((p) => p.type === 'used')))}
          {group('box', brands(products.filter((p) => p.type === 'box')))}
          {group('acc', accCats.map((c) => ({ label: c, q: 'acc=' + encodeURIComponent(c) })))}
          {group('offers', [])}
          {group('latest', [])}
          <div className="navrow"><Link href="/compare">Compare Phones</Link></div>
          <div className="navrow"><Link href="/cart">Your Cart</Link></div>
          <div className="navrow"><Link href="/terms">Terms &amp; Conditions</Link></div>
        </nav>
      </aside>
    </>
  );
}

/** Sticky "View cart" bar on mobile + optional WhatsApp button. */
export function FloatingBits() {
  const { count, total, settings } = useStore();
  const path = usePathname();
  const showBar = count > 0 && !['/cart', '/checkout', '/order-placed'].includes(path);

  useEffect(() => {
    document.body.classList.toggle('has-cartbar', showBar);
  }, [showBar]);

  const wa = settings.whatsapp.replace(/[^\d]/g, '');
  return (
    <>
      {wa && (
        <a className="wa" href={`https://wa.me/${wa}`} target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
          <IconWhatsApp />
        </a>
      )}
      {showBar && (
        <div className="cartbar">
          <div className="wrap">
            <div>
              <div style={{ fontSize: 13, color: '#ccc' }}>
                {count} item{count > 1 ? 's' : ''} in cart
              </div>
              <div className="price">Rs. {total.toLocaleString('en-PK')}</div>
            </div>
            <Link href="/cart" className="btn">
              View Cart
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
