'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import '../../styles/shared-nav.css';

const NAV_LINKS = [
  { href: '/',          label: 'Home' },
  { href: '/prompts',   label: 'Prompts' },
  { href: '/workflows', label: 'n8n Workflows' },
];


interface SharedNavProps {
  cartCount?: number;
  onCartOpen?: () => void;
}

export function SharedNav({ cartCount = 0, onCartOpen }: SharedNavProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', fn, { passive: true });
    fn();
    return () => window.removeEventListener('scroll', fn);
  }, []);

  /* Close mobile menu on route change */
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  return (
    <>
      <nav className={`snav${scrolled ? ' snav--scrolled' : ''}`} id="shared-nav">
        <div className="snav-inner">

          {/* ── Brand ── */}
          <Link href="/" className="snav-brand">
            <div className="snav-brand-mark" style={{ background: 'linear-gradient(150deg,#5DD62C,#337418)', fontSize: 10 }}>SH</div>
            <div className="snav-brand-text">
              <span className="snav-brand-name">Service Hub</span>
              <span className="snav-brand-tag">AI & Automation OS</span>
            </div>
          </Link>

          {/* ── Desktop Links ── */}
          <ul className="snav-links">
            {NAV_LINKS.map(l => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`snav-link${pathname === l.href ? ' snav-link--active' : ''}`}
                >
                  {l.label}
                  {pathname === l.href && <span className="snav-link-dot" />}
                </Link>
              </li>
            ))}
          </ul>

          {/* ── Actions ── */}
          <div className="snav-actions">
            {/* Cart icon — only shown when onCartOpen is provided */}
            {onCartOpen && (
              <button
                className={`snav-cart${cartCount > 0 ? ' snav-cart--active' : ''}`}
                onClick={onCartOpen}
                aria-label={`Cart — ${cartCount} items`}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M1 1h2.5l1.6 8.5h8.9l1.5-5.5H5.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="8" cy="15.5" r="1.2" fill="currentColor"/>
                  <circle cx="13" cy="15.5" r="1.2" fill="currentColor"/>
                </svg>
                {cartCount > 0 && <span className="snav-cart-badge">{cartCount}</span>}
              </button>
            )}

            {/* Auth CTAs */}
            <Link href="/prompts" className="snav-cta-solid" style={{ background: 'linear-gradient(150deg,#5DD62C,#337418)' }}>Browse Prompts</Link>

            {/* Mobile burger */}
            <button
              className="snav-burger"
              onClick={() => setMobileOpen(v => !v)}
              aria-label="Toggle menu"
            >
              <span className={`snav-burger-line${mobileOpen ? ' snav-burger-line--open' : ''}`} />
            </button>
          </div>
        </div>

        {/* ── Mobile Menu ── */}
        <div className={`snav-mobile${mobileOpen ? ' snav-mobile--open' : ''}`}>
          {NAV_LINKS.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`snav-mobile-link${pathname === l.href ? ' snav-mobile-link--active' : ''}`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Spacer to prevent content jump under fixed nav */}
      <div className="snav-spacer" />
    </>
  );
}
