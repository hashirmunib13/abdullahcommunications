import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Order placed',
  robots: { index: false, follow: false },
};

export default function OrderPlacedLayout({ children }: { children: React.ReactNode }) {
  return children;
}
