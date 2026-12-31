import Link from 'next/link';
import { CATEGORY } from '@/lib/catalog';
import type { Settings } from '@/lib/types';

export default function Footer({ s }: { s: Settings }) {
  const social = [
    ['WhatsApp', s.whatsapp && `https://wa.me/${s.whatsapp.replace(/[^\d]/g, '')}`],
    ['Instagram', s.instagram],
    ['Facebook', s.facebook],
    ['TikTok', s.tiktok],
  ].filter(([, url]) => url) as [string, string][];

  return (
    <footer className="site">
      <div className="wrap">
        <div className="cols">
          <div>
            <div className="logo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="Abdullah Communication" />
            </div>
            <p>{s.address}</p>
            <p>
              <a href={s.mapsUrl} target="_blank" rel="noopener">
                Get directions →
              </a>
            </p>
            {s.phone && (
              <p>
                Call us: <a href={`tel:${s.phone}`}>{s.phone}</a>
              </p>
            )}
          </div>
          <div>
            <h3>Shop</h3>
            <ul>
              {(['used', 'box', 'acc', 'offers'] as const).map((k) => (
                <li key={k}>
                  <Link href={`/category/${k}`}>{CATEGORY[k]}</Link>
                </li>
              ))}
              <li>
                <Link href="/compare">Compare Phones</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3>Follow &amp; help</h3>
            <ul>
              {social.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener">
                    {name}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/terms">Terms &amp; Conditions</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="copy">© {new Date().getFullYear()} Abdullah Communication, Lahore. Orders are confirmed by phone; payment is in advance.</div>
      </div>
    </footer>
  );
}
