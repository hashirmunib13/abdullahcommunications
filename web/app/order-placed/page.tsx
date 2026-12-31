'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { IconCheck } from '@/components/Icons';
import { pkr } from '@/lib/catalog';
import type { OrderResponse } from '@/lib/types';

export default function OrderPlaced() {
  const [o, setO] = useState<OrderResponse | null>(null);
  useEffect(() => {
    try {
      setO(JSON.parse(sessionStorage.getItem('ac-last-order') || 'null'));
    } catch {}
  }, []);

  return (
    <div className="wrap">
      <div className="done">
        <div className="tick"><IconCheck /></div>
        <h1>Thank you! Order request received.</h1>
        {o && (
          <p>
            Reference <b>{o.reference}</b> · Total <b>{pkr(o.total)}</b>
          </p>
        )}
        <ol className="steps">
          <li>We call you to confirm availability.</li>
          <li>We send you a video of the exact device and an invoice.</li>
          <li>You pay in advance (including delivery) and we dispatch your order.</li>
        </ol>
        {o?.demo && (
          <div className="note">Demo mode: no Strapi backend is connected, so this order was not saved or sent to the shop.</div>
        )}
        <Link href="/" className="btn">Back to Home</Link>
      </div>
    </div>
  );
}
