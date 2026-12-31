'use client';

import Link from 'next/link';
import { Photo } from '@/components/ProductCard';
import { useStore } from '@/components/StoreProvider';
import { maxQty, pkr } from '@/lib/catalog';

export default function CartPage() {
  const { cart, subtotal, delivery, total, setQty, remove, ready } = useStore();

  if (!ready) return <div className="wrap"><h1>Your Cart</h1></div>;

  return (
    <div className="wrap">
      <h1>Your Cart</h1>
      {!cart.length ? (
        <div className="empty">
          <p>Your cart is empty.</p>
          <Link href="/" className="btn">Start shopping</Link>
        </div>
      ) : (
        <div className="two">
          <div>
            {cart.map(({ p, qty }) => (
              <div className="line" key={p.id}>
                <Link href={`/product/${p.id}`} className="pic"><Photo src={p.thumbs[0]} alt="" p={p} /></Link>
                <div className="info">
                  <Link href={`/product/${p.id}`} className="t">{p.title}</Link>
                  <div className="price" style={{ fontSize: 16 }}>{pkr(p.price * qty)}</div>
                  <div className="row">
                    {maxQty(p) > 1 ? (
                      <div className="qty">
                        <button aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty(p.id, qty - 1)}>−</button>
                        <span>{qty}</span>
                        <button aria-label="Increase quantity" disabled={qty >= maxQty(p)} onClick={() => setQty(p.id, qty + 1)}>+</button>
                      </div>
                    ) : (
                      <span className="chiptag">Qty 1</span>
                    )}
                    <button className="link" onClick={() => remove(p.id)}>Remove</button>
                  </div>
                </div>
              </div>
            ))}
            <Link href="/" className="back">← Continue shopping</Link>
          </div>
          <aside className="side summary">
            <h2>Order summary</h2>
            <div className="tr"><span>Subtotal</span><b>{pkr(subtotal)}</b></div>
            <div className="tr"><span>Delivery</span><b>{pkr(delivery)}</b></div>
            <div className="tr total"><span>Total</span><span>{pkr(total)}</span></div>
            <p style={{ fontSize: 13, color: 'var(--mut)' }}>No payment on the website. We call to confirm, send a video of the device, then you pay in advance.</p>
            <Link href="/checkout" className="btn block">Proceed to Checkout</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
