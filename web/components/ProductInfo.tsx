'use client';

import { useState } from 'react';
import { isApple, isPhone } from '@/lib/catalog';
import type { Product } from '@/lib/types';

/** Key/value table of every listed fact. */
export function FactTable({ p }: { p: Product }) {
  const rows: [string, string | undefined][] = [
    ['Brand', p.brand],
    ['Storage', isPhone(p) ? p.storage : undefined],
    ['RAM', isPhone(p) && !isApple(p) ? p.ram : undefined],
    ['PTA', isPhone(p) ? p.pta : undefined],
    [p.type === 'used' ? 'Condition' : 'Box status', p.seal],
    ['Network', p.unlock],
    ['Battery health', isApple(p) ? p.battery : undefined],
    ['Type', p.accCategory],
    ['Original / Copy', p.origin],
    ['Colour', p.color],
  ];
  const shown = rows.filter(([, v]) => v);
  if (!shown.length) return null;
  return (
    <dl className="facts">
      {shown.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Details/specs: tabs for used phones, specs + verdict for box packs. */
export function ProductInfo({ p }: { p: Product }) {
  const [tab, setTab] = useState<'d' | 's'>('d');

  if (p.type === 'used') {
    return (
      <>
        <div role="tablist" className="tabs">
          <button role="tab" aria-selected={tab === 'd'} onClick={() => setTab('d')}>Condition</button>
          <button role="tab" aria-selected={tab === 's'} onClick={() => setTab('s')}>Specifications</button>
        </div>
        {tab === 'd' ? (
          <>
            {p.great.length > 0 && (
              <div className="box good">
                <h3>What’s great</h3>
                <ul>{p.great.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            )}
            {p.notes.length > 0 && (
              <div className="box note">
                <h3>Things to note</h3>
                <ul>{p.notes.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            )}
            {!p.great.length && !p.notes.length && <div className="box muted"><p>Ask us for a full condition report.</p></div>}
          </>
        ) : (
          <div className="box"><p>{p.specs || 'Specifications not listed yet.'}</p></div>
        )}
      </>
    );
  }

  return (
    <>
      {p.specs && (
        <div className="box">
          <h3>Specifications</h3>
          <p>{p.specs}</p>
        </div>
      )}
      {p.verdict && (
        <div className="box note">
          <h3>Our verdict</h3>
          <p>{p.verdict}</p>
        </div>
      )}
    </>
  );
}
