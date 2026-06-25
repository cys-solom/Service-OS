'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

/**
 * RouteProgress — Premium top loading bar with shimmer glow.
 * Triggers on every pathname change. No third-party deps.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle');
  const prev   = useRef(pathname);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  useEffect(() => {
    if (prev.current === pathname) return;
    prev.current = pathname;
    clear();

    setPhase('running');
    const t1 = setTimeout(() => setPhase('done'),  350);
    const t2 = setTimeout(() => setPhase('idle'),  750);
    timers.current = [t1, t2];

    return clear;
  }, [pathname]);

  if (phase === 'idle') return null;

  return (
    <>
      <style>{`
        @keyframes _rp-run {
          0%   { transform: scaleX(.05) translateX(0); }
          40%  { transform: scaleX(.45) translateX(50%); }
          100% { transform: scaleX(.9)  translateX(60%); }
        }
        @keyframes _rp-done {
          from { transform: scaleX(.9) translateX(60%); opacity: 1; }
          to   { transform: scaleX(1)  translateX(0%);  opacity: 0; }
        }
        @keyframes _rp-glow {
          0%,100% { opacity: .7; }
          50%      { opacity: 1; }
        }
      `}</style>

      {/* Track */}
      <div aria-hidden="true" style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: '3px',
        zIndex: 9999, pointerEvents: 'none', overflow: 'hidden',
        background: 'rgba(93,214,44,.08)',
      }}>
        {/* Bar */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(150deg,#5DD62C,#4bbf22)',
          backgroundSize: '200% 100%',
          transformOrigin: 'left center',
          animation: phase === 'done'
            ? '_rp-done .4s cubic-bezier(.22,1,.36,1) forwards'
            : '_rp-run 1.6s cubic-bezier(.22,1,.36,1) forwards',
        }} />
        {/* Glow dot */}
        <div style={{
          position: 'absolute', top: '-3px', right: phase === 'done' ? '0' : '10%',
          width: '80px', height: '10px',
          background: 'radial-gradient(ellipse, rgba(93,214,44,.8) 0%, transparent 70%)',
          animation: '_rp-glow 1s ease infinite',
          pointerEvents: 'none',
          transition: 'right .3s',
        }} />
      </div>

      {/* Subtle overlay flash */}
      {phase === 'running' && (
        <div aria-hidden="true" style={{
          position: 'fixed', inset: 0, zIndex: 9998,
          background: 'rgba(93,214,44,.012)',
          pointerEvents: 'none',
          animation: '_rp-glow .35s ease forwards',
        }} />
      )}
    </>
  );
}
