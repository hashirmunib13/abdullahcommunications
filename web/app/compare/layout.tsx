import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Compare Phones',
  description: 'Compare used and box pack phones side by side — price, storage, PTA status and condition — at Abdullah Communication, Lahore.',
  keywords: ['compare phones Lahore', 'phone comparison', 'used phone specs'],
  alternates: { canonical: '/compare' },
  openGraph: {
    title: 'Compare Phones',
    description: 'Compare used and box pack phones side by side at Abdullah Communication, Lahore.',
    url: '/compare',
  },
};

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return children;
}
