type P = { className?: string };
const S = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props} />
);

export const IconMenu = (p: P) => (<S {...p}><path d="M4 6h16M4 12h16M4 18h16" /></S>);
export const IconClose = (p: P) => (<S {...p}><path d="M6 6l12 12M18 6L6 18" /></S>);
export const IconSearch = (p: P) => (<S {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></S>);
export const IconCart = (p: P) => (<S {...p}><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" /><circle cx="10" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" /></S>);
export const IconPhone = (p: P) => (<S {...p}><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M11 18.5h2" /></S>);
export const IconUsed = (p: P) => (<S {...p}><rect x="7" y="2.5" width="10" height="19" rx="2" /><path d="M3 9a5 5 0 0 1 2-3M21 15a5 5 0 0 1-2 3" /></S>);
export const IconBox = (p: P) => (<S {...p}><path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5l9 4.5 9-4.5M12 12v9" /></S>);
export const IconHeadphones = (p: P) => (<S {...p}><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></S>);
export const IconTag = (p: P) => (<S {...p}><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.3" /></S>);
export const IconCompare = (p: P) => (<S {...p}><rect x="3" y="4" width="7" height="16" rx="1.5" /><rect x="14" y="4" width="7" height="16" rx="1.5" /></S>);
export const IconBack = (p: P) => (<S {...p}><path d="M15 18l-6-6 6-6" /></S>);
export const IconChevron = (p: P & { open?: boolean }) => (
  <S className={p.className} style={{ width: 18, height: 18, transform: p.open ? 'rotate(180deg)' : undefined, transition: 'transform .15s' }}>
    <path d="M6 9l6 6 6-6" />
  </S>
);
export const IconCheck = (p: P) => (<S {...p} strokeWidth={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></S>);
export const IconPin = (p: P) => (<S {...p}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></S>);
export const IconWhatsApp = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.7 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5-4.5-.2-.2-1.2-1.6-1.2-3.1s.8-2.2 1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.2.1.8-.1 1.5z" />
  </svg>
);
