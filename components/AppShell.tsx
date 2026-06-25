'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAppStore } from '@/store/app-store';
import { Header } from '@/components/layout/Header';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { enrichPrompts } from '@/lib/prompt-enrichment';
import type { CurrentView, Prompt } from '@/data/types';

interface AppShellProps {
  db: unknown[];
  stats: Record<string, unknown>;
  categories: Record<string, unknown>;
  jobRoles: Record<string, unknown>;
  popularGoals: unknown[];
  toolIcons: Record<string, string>;
  children: React.ReactNode;
}

/* Map /prompts → library, /workflows → workflows */
const viewFromPathname = (pathname: string): CurrentView => {
  if (pathname.startsWith('/prompts'))   return 'library';
  if (pathname.startsWith('/workflows')) return 'workflows';
  return 'library';
};

/** Check if Supabase is configured with real credentials */
function isSupabaseConfigured(): boolean {
  const url  = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const key  = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
  return (
    url.startsWith('https://') &&
    !url.includes('placeholder') &&
    key.length > 20 &&
    !key.includes('placeholder')
  );
}

/** Fetch a range of prompts using the Supabase client — lazy import avoids crash when not configured */
async function fetchRange(from: number, to: number): Promise<Prompt[]> {
  try {
    const { supabase } = await import('@/lib/supabase');
    const { data, error } = await supabase
      .from('prompts')
      .select('*')
      .order('quality_score', { ascending: false, nullsFirst: false })
      .range(from, to);

    if (error || !data) {
      console.warn('[AppShell] Supabase fetch error:', error?.message);
      return [];
    }
    return data as Prompt[];
  } catch (err) {
    console.warn('[AppShell] Fetch exception:', err);
    return [];
  }
}

export function AppShell({ db, children }: AppShellProps) {
  const pathname = usePathname();
  const { engine, initEngine, mergePrompts, setRouteView } = useAppStore();
  const routeView = viewFromPathname(pathname);
  const initialized = useRef(false);
  const [supabaseError, setSupabaseError] = useState(false);

  useEffect(() => {
    setRouteView(routeView);
  }, [routeView, setRouteView]);

  useEffect(() => {
    if (initialized.current) return;
    if (engine && engine.db.length >= 500) {
      initialized.current = true;
      return;
    }

    initialized.current = true;

    // Case 1: local DB provided (AppShellRoute with PROMPTS_DB)
    if ((db as Prompt[]).length > 0) {
      const enriched = enrichPrompts(db as Prompt[]);
      initEngine(enriched);
      return;
    }

    // Case 2: Supabase not configured — show friendly error
    if (!isSupabaseConfigured()) {
      console.warn('[AppShell] Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local');
      setSupabaseError(true);
      return;
    }

    // Case 3: fetch from Supabase with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
      console.warn('[AppShell] Supabase fetch timed out after 10s');
      setSupabaseError(true);
    }, 10_000);

    // Phase 1: fetch first 600 highest-quality prompts
    fetchRange(0, 599).then((phase1) => {
      clearTimeout(timeoutId);
      if (phase1.length === 0) {
        console.warn('[AppShell] No prompts returned from Supabase — check RLS policies');
        setSupabaseError(true);
        return;
      }
      console.log(`[AppShell] Phase 1 loaded: ${phase1.length} prompts`);
      initEngine(enrichPrompts(phase1));

      // Phase 2: silently load more in the background
      setTimeout(() => {
        Promise.all([
          fetchRange(600, 1399),
          fetchRange(1400, 2199),
          fetchRange(2200, 2999),
        ]).then(([b2, b3, b4]) => {
          const extra = enrichPrompts([...b2, ...b3, ...b4]);
          if (extra.length > 0) {
            console.log(`[AppShell] Phase 2 merged: ${extra.length} more prompts`);
            mergePrompts(extra);
          }
        }).catch(() => {});
      }, 2000);
    }).catch(() => {
      clearTimeout(timeoutId);
      setSupabaseError(true);
    });

    return () => clearTimeout(timeoutId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div id="app">
      <div className="grid-overlay" />
      <div id="main-content" style={{ marginLeft: 0, marginRight: 0 }}>
        <Header />
        {supabaseError ? (
          <SupabaseErrorBanner />
        ) : (
          children
        )}
      </div>
      <ToastContainer />
    </div>
  );
}

/** Friendly error shown when Supabase is not configured or unreachable */
function SupabaseErrorBanner() {
  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '32px 24px', gap: 20, textAlign: 'center',
      fontFamily: "'Cairo', system-ui, sans-serif", direction: 'rtl',
    }}>
      <div style={{
        width: 64, height: 64, borderRadius: 16,
        background: 'rgba(255,80,80,.1)', border: '1px solid rgba(255,80,80,.25)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28,
      }}>⚠️</div>
      <div>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#F8F8F8' }}>
          تعذّر تحميل البيانات
        </h2>
        <p style={{ margin: '8px 0 0', fontSize: 14, color: 'rgba(248,248,248,.5)', maxWidth: 380 }}>
          لا يمكن الاتصال بقاعدة البيانات. تأكد من إعداد{' '}
          <code style={{ fontSize: 12, background: 'rgba(255,255,255,.08)', padding: '1px 6px', borderRadius: 4 }}>
            .env.local
          </code>{' '}
          بـ credentials الصحيحة لـ Supabase.
        </p>
      </div>
      <button
        onClick={() => window.location.reload()}
        style={{
          padding: '10px 24px', borderRadius: 10, border: 'none', cursor: 'pointer',
          background: 'linear-gradient(135deg, #5DD62C, #337418)',
          color: '#0a130a', fontWeight: 700, fontSize: 14,
          fontFamily: "'Cairo', sans-serif",
        }}
      >
        إعادة المحاولة
      </button>
    </div>
  );
}
