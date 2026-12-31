import type { Metadata } from 'next';
import { Fragment } from 'react';
import { getSettings } from '@/lib/strapi';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Order, delivery and payment terms for Abdullah Communication in Lahore.',
  alternates: { canonical: '/terms' },
};

type Block =
  | { kind: 'h'; num: string; text: string }
  | { kind: 'clause'; num: string; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'p'; text: string };

/**
 * Turns the plain Terms text from Strapi into structure:
 *   "1. Orders"          → section heading
 *   "1.1 Most used ..."  → numbered clause
 *   "• item" / "- item"  → bullet list
 *   anything else        → paragraph
 */
function parse(text: string): Block[] {
  const out: Block[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    let m;
    if ((m = /^(\d+)\.\s+(.+)$/.exec(line))) out.push({ kind: 'h', num: m[1], text: m[2] });
    else if ((m = /^(\d+\.\d+)\s+(.+)$/.exec(line))) out.push({ kind: 'clause', num: m[1], text: m[2] });
    else if ((m = /^[•\-*]\s*(.+)$/.exec(line))) {
      const last = out[out.length - 1];
      if (last?.kind === 'list') last.items.push(m[1]);
      else out.push({ kind: 'list', items: [m[1]] });
    } else out.push({ kind: 'p', text: line });
  }
  return out;
}

export default async function TermsPage() {
  const blocks = parse((await getSettings()).terms);
  const sections = blocks.filter((b): b is Extract<Block, { kind: 'h' }> => b.kind === 'h');

  return (
    <div className="wrap terms">
      <h1>Terms &amp; Conditions</h1>

      {sections.length > 3 && (
        <nav className="toc" aria-label="Sections">
          <b>Jump to</b>
          <ol>
            {sections.map((s) => (
              <li key={s.num}>
                <a href={`#s${s.num}`}>{s.text}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <article className="termsbody">
        {blocks.map((b, i) => (
          <Fragment key={i}>
            {b.kind === 'h' && (
              <h2 id={`s${b.num}`}>
                <span className="num">{b.num}</span>
                {b.text}
              </h2>
            )}
            {b.kind === 'clause' && (
              <p className="clause">
                <span className="num">{b.num}</span>
                <span>{b.text}</span>
              </p>
            )}
            {b.kind === 'list' && (
              <ul>
                {b.items.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            )}
            {b.kind === 'p' && <p className={i === 0 ? 'lead' : undefined}>{b.text}</p>}
          </Fragment>
        ))}
      </article>
    </div>
  );
}
