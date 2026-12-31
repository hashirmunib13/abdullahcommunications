import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="wrap">
      <div className="done">
        <h1>Page not found</h1>
        <p>This product may have been sold or removed.</p>
        <Link href="/" className="btn">Back to Home</Link>
      </div>
    </div>
  );
}
