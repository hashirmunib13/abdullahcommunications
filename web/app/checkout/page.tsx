'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useStore } from '@/components/StoreProvider';
import { cleanPhone, PHONE_RE, pkr } from '@/lib/catalog';
import type { OrderResponse } from '@/lib/types';

export default function CheckoutPage() {
  const { cart, subtotal, delivery, total, clear, ready } = useStore();
  const router = useRouter();
  const [f, setF] = useState({ name: '', city: 'Lahore', phone: '', address: '' });
  const [agree, setAgree] = useState(false);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const valid = {
    name: f.name.trim().length > 1,
    city: f.city.trim().length > 1,
    phone: PHONE_RE.test(cleanPhone(f.phone)),
  };
  const ok = valid.name && valid.city && valid.phone && agree && cart.length > 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!ok || busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: { ...f, phone: cleanPhone(f.phone) },
          items: cart.map((i) => ({ id: i.p.id, qty: i.qty })),
          termsAccepted: agree,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Your order could not be sent. Please try again.');
      try {
        sessionStorage.setItem('ac-last-order', JSON.stringify(data as OrderResponse));
      } catch {}
      router.replace('/order-placed');
      clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setBusy(false);
    }
  };

  if (!ready) return <div className="wrap"><h1>Checkout</h1></div>;
  if (!cart.length)
    return (
      <div className="wrap">
        <h1>Checkout</h1>
        <div className="empty"><p>Your cart is empty.</p><Link href="/" className="btn">Start shopping</Link></div>
      </div>
    );

  const field = (k: keyof typeof f, label: string, props: React.InputHTMLAttributes<HTMLInputElement>, msg?: string) => (
    <>
      <label className="f" htmlFor={k}>{label}</label>
      <input id={k} className="input" value={f[k]} onChange={(e) => setF((s) => ({ ...s, [k]: e.target.value }))} {...props} />
      {msg && touched && !valid[k as keyof typeof valid] && <div className="err">{msg}</div>}
    </>
  );

  return (
    <div className="wrap">
      <h1>Checkout</h1>
      <div className="two">
        <form onSubmit={submit} noValidate>
          <ol className="steps" style={{ marginTop: 0 }}>
            <li>Send your order request. Nothing is reserved or charged yet.</li>
            <li>We call to confirm availability and send you a video of the exact device.</li>
            <li>You get an invoice and pay 100% in advance, including delivery.</li>
            <li>We dispatch once your payment is confirmed.</li>
          </ol>
          {field('name', 'Full name', { autoComplete: 'name', placeholder: 'Your full name' }, 'Please enter your name.')}
          {field('phone', 'Mobile number', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', placeholder: '03XX XXXXXXX' }, 'Enter a valid Pakistani mobile number, e.g. 0300 1234567.')}
          {field('city', 'City', { autoComplete: 'address-level2' }, 'Please enter your city.')}
          <label className="f" htmlFor="address">Delivery address <span style={{ color: 'var(--mut)', fontWeight: 400 }}>(optional)</span></label>
          <textarea id="address" className="input" autoComplete="street-address" placeholder="House, street, area" value={f.address} onChange={(e) => setF((s) => ({ ...s, address: e.target.value }))} />

          <label className="check">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>
              I am 18 or older and I agree to the{' '}
              <Link href="/terms" target="_blank" className="link" style={{ minHeight: 0 }}>Terms &amp; Conditions</Link>.
            </span>
          </label>
          {touched && !agree && <div className="err">Please confirm you are 18 or older and accept the Terms to continue.</div>}
          {error && <div className="note" style={{ background: '#fdecea', color: 'var(--err)' }}>{error}</div>}

          <button className="btn block" style={{ marginTop: 18 }} disabled={busy} type="submit">
            {busy ? 'Sending…' : `Place Order Request · ${pkr(total)}`}
          </button>
        </form>

        <aside className="side summary">
          <h2>Order summary</h2>
          {cart.map(({ p, qty }) => (
            <div className="tr" key={p.id}>
              <span style={{ flex: 1 }}>{p.title} × {qty}</span>
              <b>{pkr(p.price * qty)}</b>
            </div>
          ))}
          <div className="tr" style={{ borderTop: '1px solid var(--line)', marginTop: 6 }}><span>Subtotal</span><b>{pkr(subtotal)}</b></div>
          <div className="tr"><span>Delivery</span><b>{pkr(delivery)}</b></div>
          <div className="tr total"><span>Total</span><span>{pkr(total)}</span></div>
        </aside>
      </div>
    </div>
  );
}
