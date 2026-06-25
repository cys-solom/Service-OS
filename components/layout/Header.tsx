'use client';

import { useState, useCallback, useRef, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useAppStore } from '@/store/app-store';
import { Icon } from '@/lib/Icon';
import Link from 'next/link';

// ── Static suggestion list (bilingual) ───────────────────────────
const HEADER_SUGGESTIONS = [
  { ar: 'سكريبت تيك توك', en: 'TikTok script' },
  { ar: 'إعلان فيسبوك', en: 'Facebook ad' },
  { ar: 'كابشن انستجرام', en: 'Instagram caption' },
  { ar: 'خطة أعمال', en: 'Business plan' },
  { ar: 'بيع واغلاق صفقات', en: 'Sales closing' },
  { ar: 'سيرة ذاتية', en: 'Resume / CV' },
  { ar: 'وصف منتج', en: 'Product description' },
  { ar: 'برمجة وكود', en: 'Coding & code review' },
  { ar: 'تصميم هوية بصرية', en: 'Brand identity design' },
  { ar: 'أتمتة سير عمل', en: 'Workflow automation' },
];

/* Breadcrumb labels per path segment */
const BREADCRUMBS: Record<string, { ar: string; en: string }> = {
  prompts:   { ar: 'مكتبة البرومبتات', en: 'AI Prompts' },
  workflows: { ar: 'قوالب n8n',        en: 'n8n Workflows' },
  access:    { ar: 'الدخول',            en: 'Access' },
};

// ── Component ─────────────────────────────────────────────────────
export function Header() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { handleSearch, getFilters, promptsSubView, setPromptsSubView } = useAppStore();
  const isRtl = locale === 'ar';

  const [value, setValue] = useState(getFilters().query);
  const [focused, setFocused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapRef  = useRef<HTMLDivElement>(null);

  /* Current page segment for breadcrumb */
  const segment = pathname.split('/').filter(Boolean)[0] ?? '';
  const crumb   = BREADCRUMBS[segment];
  const isInner = !!crumb;  /* are we inside an inner page? */

  // Filter suggestions by what user typed
  const filteredSugg = value.trim().length > 0
    ? HEADER_SUGGESTIONS.filter(s =>
        s.en.toLowerCase().includes(value.toLowerCase()) ||
        s.ar.includes(value)
      ).slice(0, 5)
    : HEADER_SUGGESTIONS.slice(0, 6);

  const goSearch = useCallback((v: string) => {
    if (pathname !== '/prompts') router.push('/prompts');
    if (promptsSubView !== 'browse') setPromptsSubView('browse');
    handleSearch(v);
    setFocused(false);
  }, [handleSearch, pathname, promptsSubView, router, setPromptsSubView]);

  const onChangeDebounced = useCallback((v: string) => {
    setValue(v);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (v.trim()) goSearch(v);
    }, 450);
  }, [goSearch]);

  const onClear = useCallback(() => {
    setValue('');
    if (timerRef.current) clearTimeout(timerRef.current);
    handleSearch('');
    setFocused(false);
  }, [handleSearch]);

  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (timerRef.current) clearTimeout(timerRef.current);
      goSearch(value);
    }
    if (e.key === 'Escape') {
      setFocused(false);
      setValue('');
      if (timerRef.current) clearTimeout(timerRef.current);
      handleSearch('');
    }
  }, [goSearch, handleSearch, value]);

  return (
    <header className="top-header">

      {/* ── Left: Logo + Breadcrumb ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>

        {/* Home logo link */}
        <Link
          href="/"
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            textDecoration: 'none', color: 'inherit',
            transition: 'opacity 0.18s',
          }}
          onMouseEnter={e => (e.currentTarget as HTMLAnchorElement).style.opacity = '0.8'}
          onMouseLeave={e => (e.currentTarget as HTMLAnchorElement).style.opacity = '1'}
        >
          {/* SH Logo */}
          <div style={{
            width: 32, height: 32, borderRadius: 9,
            background: 'linear-gradient(150deg,#5DD62C,#337418)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 900, color: '#fff',
            letterSpacing: -0.5, flexShrink: 0,
          }}>
            SH
          </div>
          <span style={{
            fontSize: 14, fontWeight: 700, color: 'var(--text-primary)',
            letterSpacing: '-0.02em',
            display: window?.innerWidth > 640 ? 'block' : 'none',
          }}>
            Service Hub
          </span>
        </Link>

        {/* Breadcrumb separator + page name */}
        {isInner && (
          <>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden
              style={{ color: 'var(--text-muted)', flexShrink: 0, transform: isRtl ? 'scaleX(-1)' : 'none' }}>
              <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5"
                strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span style={{
              fontSize: 13, fontWeight: 600,
              color: 'var(--text-secondary)',
              letterSpacing: '-0.01em',
            }}>
              {isRtl ? crumb.ar : crumb.en}
            </span>
          </>
        )}
      </div>

      {/* ── Center: Global Search ── */}
      <div
        className="global-search-wrap"
        ref={wrapRef}
        style={{ position: 'relative', flex: 1, maxWidth: 480, margin: '0 16px' }}
      >
        <span className="global-search-icon"><Icon name="search" size={15} /></span>
        <input
          id="global-search"
          type="text"
          className="global-search-input"
          placeholder={t('search_placeholder')}
          value={value}
          onChange={(e) => onChangeDebounced(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          spellCheck={false}
        />
        {value && (
          <button className="global-search-clear" onClick={onClear} aria-label="Clear">
            <Icon name="close" size={13} />
          </button>
        )}

        {/* Suggestions dropdown */}
        {focused && filteredSugg.length > 0 && (
          <div className="header-suggestions">
            {filteredSugg.map((s) => (
              <button
                key={s.en}
                className="header-sugg-row"
                onMouseDown={() => {
                  const text = isRtl ? s.ar : s.en;
                  setValue(text);
                  goSearch(text);
                }}
              >
                <span className="header-sugg-icon"><Icon name="search" size={12} /></span>
                <span>{isRtl ? s.ar : s.en}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Right: Nav links + Lang ── */}
      <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>

        {/* Quick nav: Prompts */}
        <NavLink href="/prompts" active={pathname.startsWith('/prompts')}>
          {isRtl ? 'البرومبتات' : 'Prompts'}
        </NavLink>

        {/* Quick nav: Workflows */}
        <NavLink href="/workflows" active={pathname.startsWith('/workflows')}>
          {isRtl ? 'Workflows' : 'Workflows'}
        </NavLink>

        <LangToggle />
      </div>
    </header>
  );
}

/* ── Small nav pill link ─────────────────────────────────────────── */
function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      style={{
        display: 'inline-flex', alignItems: 'center',
        padding: '5px 12px', borderRadius: 8, fontSize: 12.5, fontWeight: 600,
        textDecoration: 'none',
        transition: 'all 0.18s ease',
        background: active ? 'rgba(93,214,44,0.12)' : 'transparent',
        color: active ? '#5DD62C' : 'var(--text-secondary)',
        border: active ? '1px solid rgba(93,214,44,0.2)' : '1px solid transparent',
      }}
      onMouseEnter={e => {
        if (!active) {
          (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(248,248,248,0.05)';
          (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-primary)';
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          (e.currentTarget as HTMLAnchorElement).style.background = 'transparent';
          (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)';
        }
      }}
    >
      {children}
    </Link>
  );
}

/* ── Language toggle ─────────────────────────────────────────────── */
function LangToggle() {
  const t = useTranslations();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const toggle = () => {
    const curr = document.documentElement.lang ?? 'en';
    const next = curr === 'en' ? 'ar' : 'en';
    document.cookie = `lang=${next}; path=/; max-age=31536000`;
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
    startTransition(() => router.refresh());
  };

  return (
    <button className="lang-btn" onClick={toggle} title={t('switch_language')} disabled={isPending}>
      <Icon name="globe" size={14} />
      <span>{t('lang_toggle')}</span>
    </button>
  );
}
