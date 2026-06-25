'use client';

/**
 * LibraryClientWrapper
 *
 * Uses a two-stage mount strategy to avoid the "Rendered more hooks than
 * during the previous render" error that occurs when the engine store
 * transitions from null → populated:
 *
 * Stage 1 (mounted=false): render nothing (null) — no hooks from LibraryPage
 * Stage 2 (mounted=true):  render LibraryPage — all hooks run consistently
 *
 * LibraryPage itself shows an inline skeleton until engine is ready.
 */
import { useState, useEffect } from 'react';
import type { LibraryPageProps } from './LibraryPage';

// Lazy import to avoid server-side execution
let LibraryPageModule: typeof import('./LibraryPage') | null = null;

function LazyLibraryPage(props: LibraryPageProps) {
  const [Comp, setComp] = useState<React.ComponentType<LibraryPageProps> | null>(null);

  useEffect(() => {
    import('./LibraryPage').then((m) => {
      LibraryPageModule = m;
      setComp(() => m.LibraryPage);
    });
  }, []);

  if (!Comp) {
    // Minimal placeholder while JS bundle loads (usually < 300ms)
    return (
      <div id="view-library">
        <div style={{ padding: '24px 24px 12px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="skeleton" style={{ width: 180, height: 28, borderRadius: 8 }} />
        </div>
        <div id="prompts-grid">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="prompt-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12, opacity: 1 - i * 0.15 }}>
              <div className="skeleton" style={{ width: 90, height: 20, borderRadius: 10 }} />
              <div className="skeleton" style={{ width: '80%', height: 22, borderRadius: 6 }} />
              <div className="skeleton" style={{ width: '60%', height: 22, borderRadius: 6 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return <Comp {...props} />;
}

export function LibraryClientWrapper(props: LibraryPageProps) {
  return <LazyLibraryPage {...props} />;
}
