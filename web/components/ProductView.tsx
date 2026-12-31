'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CATEGORY, maxQty, pkr, TYPE_LABEL } from '@/lib/catalog';
import type { Product } from '@/lib/types';
import { IconBack, IconClose } from './Icons';
import { AddButton, Photo } from './ProductCard';
import { FactTable, ProductInfo } from './ProductInfo';
import { useStore } from './StoreProvider';

export default function ProductView({ p }: { p: Product }) {
  const { settings, inCart } = useStore();
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [lb, setLb] = useState<number | null>(null);
  const mq = maxQty(p);
  const wa = settings.whatsapp.replace(/[^\d]/g, '');

  return (
    <div className="wrap">
      <Link href={`/category/${p.type}`} className="back">
        <IconBack /> {CATEGORY[p.type]}
      </Link>

      <div className="pdp">
        <div className="gallery">
          <button className="main" onClick={() => p.images.length && setLb(img)} aria-label={p.images.length ? 'View photo full screen' : 'No photo'}>
            {p.offer && <span className="tag">Limited offer</span>}
            <Photo src={p.images[img]} alt={p.title} p={p} />
          </button>
          {p.images.length > 1 && (
            <div className="thumbs">
              {p.thumbs.map((src, i) => (
                <button key={src + i} className={i === img ? 'on' : ''} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`}>
                  <Photo src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <span className="chiptag">{TYPE_LABEL[p.type]}</span>
          <h1 style={{ marginTop: 10 }}>{p.title}</h1>
          <div className="price lg">{pkr(p.price)}</div>

          <div className="buybox">
            <div className="avail">{p.type === 'used' ? 'Only 1 piece available' : mq > 1 ? `${mq} in stock` : 'In stock'}</div>
            {mq > 1 && !inCart(p.id) && (
              <div className="row">
                <b>Quantity</b>
                <div className="qty">
                  <button aria-label="Decrease" disabled={qty <= 1} onClick={() => setQty(qty - 1)}>−</button>
                  <span>{qty}</span>
                  <button aria-label="Increase" disabled={qty >= mq} onClick={() => setQty(qty + 1)}>+</button>
                </div>
              </div>
            )}
            <AddButton p={p} qty={qty} className="btn block" />
            {inCart(p.id) && (
              <Link href="/cart" className="btn dark block">Go to Cart</Link>
            )}
            {wa && (
              <a className="btn ghost block" target="_blank" rel="noopener" href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hi, is this available? ${p.title} – ${pkr(p.price)}`)}`}>
                Ask on WhatsApp
              </a>
            )}
          </div>

          <FactTable p={p} />
          <ProductInfo p={p} />
        </div>
      </div>

      {lb !== null && <Lightbox images={p.images} start={lb} close={() => setLb(null)} />}
    </div>
  );
}

function Lightbox({ images, start, close }: { images: string[]; start: number; close: () => void }) {
  const [i, setI] = useState(start);
  const [x, setX] = useState(0);
  const n = images.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onTouchStart={(e) => setX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const d = e.changedTouches[0].clientX - x;
        if (Math.abs(d) > 50) go(d < 0 ? 1 : -1);
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={images[i]} alt="" />
      <button style={{ top: 16, right: 16 }} aria-label="Close" onClick={close}>
        <IconClose />
      </button>
      {n > 1 && (
        <>
          <button style={{ left: 12 }} aria-label="Previous photo" onClick={() => go(-1)}>‹</button>
          <button style={{ right: 12 }} aria-label="Next photo" onClick={() => go(1)}>›</button>
          <span className="n">{i + 1} / {n}</span>
        </>
      )}
    </div>
  );
}
