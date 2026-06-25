'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, ReactNode } from 'react';

/**
 * PageTransition — smooth fade + subtle upward slide on every route change.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const ref      = useRef<HTMLDivElement>(null);
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;

    const el = ref.current;
    if (!el) return;

    // Kick the animation by toggling the class
    el.classList.remove('page-enter');
    void el.offsetWidth; // force reflow
    el.classList.add('page-enter');

    // Scroll to top on route change
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <>
      <style>{`
        @keyframes _page-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .page-enter {
          animation: _page-in 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>
      <div ref={ref} className="page-enter" style={{ minHeight: '100vh' }}>
        {children}
      </div>
    </>
  );
}
