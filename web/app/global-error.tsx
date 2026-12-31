'use client';

/** Shown if the shop data (Strapi) can't be loaded at all. */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', padding: 24, textAlign: 'center', color: '#2b2b2b' }}>
        <h1>We’ll be right back</h1>
        <p>The shop couldn’t load just now. Please try again in a moment.</p>
        <button
          onClick={reset}
          style={{ background: '#ffcb23', border: 0, borderRadius: 12, padding: '12px 20px', fontWeight: 700, fontSize: 16 }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
