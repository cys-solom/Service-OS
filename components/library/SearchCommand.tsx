'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useAppStore } from '@/store/app-store';
import { Icon } from '@/lib/Icon';
import { localizeCategory, localizePromptTitle, localizeValue } from '@/lib/localize';
import type { Prompt } from '@/data/types';
import type { SearchResult } from '@/lib/supabase';

const RECENT_KEY = 'sh:recent-searches';
const MAX_RECENT = 6;

function getRecent(): string[] {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]'); }
  catch { return []; }
}
function saveRecent(q: string) {
  const prev = getRecent().filter((s) => s !== q);
  localStorage.setItem(RECENT_KEY, JSON.stringify([q, ...prev].slice(0, MAX_RECENT)));
}

interface SearchCommandProps {
  open: boolean;
  onClose: () => void;
}

export function SearchCommand({ open, onClose }: SearchCommandProps) {
  const locale = useLocale();
  const t = useTranslations();
  const { engine, handleSearch, setFilter, setPromptsSubView } = useAppStore();

  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(-1);

  // Supabase-powered suggestions
  const [supabaseSuggestions, setSupabaseSuggestions] = useState<SearchResult[]>([]);
  const [isSuggestLoading, setIsSuggestLoading] = useState(false);
  const suggestAbortRef = useRef<AbortController | undefined>(undefined);
  const suggestTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef  = useRef<HTMLDivElement>(null);
  const recent = useMemo(() => (open ? getRecent() : []), [open]);

  // Fetch suggestions from Supabase (debounced)
  const fetchSuggestions = useCallback(async (q: string) => {
    if (!q || q.length < 2) { setSupabaseSuggestions([]); return; }
    if (suggestAbortRef.current) suggestAbortRef.current.abort();
    suggestAbortRef.current = new AbortController();
    setIsSuggestLoading(true);
    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(q)}&limit=8`,
        { signal: suggestAbortRef.current.signal }
      );
      const json = await res.json() as { data: SearchResult[] };
      setSupabaseSuggestions(json.data ?? []);
    } catch {}
    finally { setIsSuggestLoading(false); }
  }, []);

  // Fallback to in-memory engine suggestions
  const localSuggestions = useMemo(() => {
    if (!query.trim() || !engine) return [];
    return engine.getSuggestions(query.trim(), 8);
  }, [query, engine]);

  // Merge: prefer Supabase results, fallback to local
  const suggestions: (Prompt | SearchResult)[] = supabaseSuggestions.length > 0
    ? supabaseSuggestions
    : localSuggestions;

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, [open]);

  const commitSearch = useCallback((q: string) => {
    saveRecent(q);
    handleSearch(q);
    setPromptsSubView('browse');
    onClose();
  }, [handleSearch, setPromptsSubView, onClose]);

  const openPrompt = useCallback((p: Prompt | SearchResult) => {
    if (query.trim()) saveRecent(query.trim());
    window.dispatchEvent(new CustomEvent('openPrompt', { detail: p.id }));
    onClose();
  }, [query, onClose]);

  const selectCategory = useCallback((cat: string) => {
    setFilter('goalCategory', cat);
    setPromptsSubView('browse');
    onClose();
  }, [setFilter, setPromptsSubView, onClose]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCursor((c) => Math.min(c + 1, suggestions.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCursor((c) => Math.max(c - 1, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (cursor >= 0 && suggestions[cursor]) {
          openPrompt(suggestions[cursor]);
        } else if (query.trim()) {
          commitSearch(query.trim());
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, cursor, suggestions, query, commitSearch, openPrompt, onClose]);

  // Scroll cursor into view
  useEffect(() => {
    if (cursor >= 0 && listRef.current) {
      const item = listRef.current.querySelector(`[data-idx="${cursor}"]`) as HTMLElement | null;
      item?.scrollIntoView({ block: 'nearest' });
    }
  }, [cursor]);

  const QUICK_CATS = [
    { label: 'Marketing',        icon: '📢', color: '#5DD62C' },
    { label: 'Content Creation', icon: '✍️', color: '#22d3ee' },
    { label: 'Coding & Tech',    icon: '💻', color: '#60a5fa' },
    { label: 'Business',         icon: '💼', color: '#60a5fa' },
    { label: 'Design',           icon: '🎨', color: '#5DD62C' },
    { label: 'Automation',       icon: '🤖', color: '#22d3ee' },
  ];

  if (!open) return null;

  const totalCount = engine?.db.length ?? 6430;  // fallback to known Supabase count
  const showSuggestions = query.trim().length >= 1;
  const showRecent = !showSuggestions && recent.length > 0;

  return (
    <div id="search-command-overlay" onClick={onClose}>
      <div
        id="search-command-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Search prompts"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Search Input ─────────────────────────────────── */}
        <div className="sc-input-wrap">
          <Icon name="search" size={18} />
          <input
            ref={inputRef}
            id="search-command-input"
            className="sc-input"
            placeholder={locale === 'ar'
              ? `ابحث في ${totalCount.toLocaleString()} برومبت بالهدف أو حالة الاستخدام…`
              : `Search ${totalCount.toLocaleString()} prompts by goal, use case, or outcome…`}
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              setCursor(-1);
              clearTimeout(suggestTimerRef.current);
              suggestTimerRef.current = setTimeout(() => fetchSuggestions(val), 200);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim() && cursor < 0) {
                commitSearch(query.trim());
              }
            }}
            autoComplete="off"
            spellCheck={false}
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
          />
          {query && (
            <button className="sc-clear" onClick={() => { setQuery(''); inputRef.current?.focus(); }}>
              <Icon name="close" size={14} />
            </button>
          )}
          <kbd className="sc-kbd">Esc</kbd>
        </div>

        {/* ── Body ─────────────────────────────────────────── */}
        <div className="sc-body" ref={listRef}>

          {/* Suggestions from Supabase (+ local fallback) */}
          {showSuggestions && (
            <>
              {isSuggestLoading && suggestions.length === 0 && (
                <div className="sc-loading">
                  <span className="sc-spinner" />
                  {' '}{locale === 'ar' ? 'جارٍ البحث…' : 'Searching…'}
                </div>
              )}
              {suggestions.length > 0 ? (
                <div className="sc-section">
                  <div className="sc-section-label">
                    <Icon name="sparkles" size={11} /> {locale === 'ar' ? 'النتائج' : 'Results'}
                  </div>
                  {suggestions.map((p, i) => (
                    <button
                      key={p.id}
                      data-idx={i}
                      className={`sc-item ${cursor === i ? 'sc-item--active' : ''}`}
                      onClick={() => openPrompt(p)}
                      onMouseEnter={() => setCursor(i)}
                    >
                      <span className="sc-item-icon">
                        {categoryEmoji(p.goal_category)}
                      </span>
                      <span className="sc-item-body">
                        <span className="sc-item-title">
                          {highlight(
                            'title_ar' in p && locale === 'ar' && (p as SearchResult).title_ar
                              ? (p as SearchResult).title_ar!
                              : p.title_en ?? '',
                            query
                          )}
                        </span>
                        <span className="sc-item-cat">{localizeCategory(p.goal_category, locale)}</span>
                      </span>
                      <span className="sc-item-score">
                        {'★'.repeat(p.quality_score ?? 0)}
                      </span>
                      <Icon name="chevronRight" size={13} />
                    </button>
                  ))}

                  {/* Search all */}
                  <button
                    className="sc-item sc-item-search-all"
                    onClick={() => commitSearch(query.trim())}
                  >
                    <span className="sc-item-icon">🔍</span>
                    <span className="sc-item-body">
                      <span className="sc-item-title">
                        {locale === 'ar' ? 'البحث في الكل عن' : 'Search all for'} <strong>&quot;{query}&quot;</strong>
                      </span>
                      <span className="sc-item-cat">
                        {locale === 'ar' ? 'عرض كل البرومبتات المطابقة' : 'See all matching prompts'}
                      </span>
                    </span>
                    <Icon name="chevronRight" size={13} />
                  </button>
                </div>
              ) : (
                <div className="sc-empty">
                  <div className="sc-empty-icon">🔍</div>
                  <div>
                    {locale === 'ar' ? 'لا توجد نتائج لـ' : 'No suggestions for'} <strong>&quot;{query}&quot;</strong>
                  </div>
                  <button className="btn btn-secondary btn-sm" onClick={() => commitSearch(query.trim())}>
                    {locale === 'ar' ? 'ابحث على أي حال' : 'Search anyway'}
                  </button>
                </div>
              )}
            </>
          )}

          {/* Recent searches */}
          {showRecent && (
            <div className="sc-section">
              <div className="sc-section-label">
                <Icon name="history" size={11} /> {locale === 'ar' ? 'بحث سابق' : 'Recent'}
              </div>
              {recent.map((r) => (
                <button
                  key={r}
                  className="sc-item"
                  onClick={() => { setQuery(r); inputRef.current?.focus(); }}
                >
                  <span className="sc-item-icon">🕒</span>
                  <span className="sc-item-body">
                    <span className="sc-item-title">{r}</span>
                  </span>
                  <Icon name="chevronRight" size={13} />
                </button>
              ))}
            </div>
          )}

          {/* Quick categories */}
          {!showSuggestions && (
            <div className="sc-section">
              <div className="sc-section-label">
                <Icon name="target" size={11} /> {locale === 'ar' ? 'تصفح حسب الفئة' : 'Browse by category'}
              </div>
              <div className="sc-cats">
                {QUICK_CATS.map((c) => (
                  <button
                    key={c.label}
                    className="sc-cat-pill"
                    style={{ '--cat-color': c.color } as React.CSSProperties}
                    onClick={() => selectCategory(c.label)}
                  >
                    <span>{c.icon}</span>
                    <span>{localizeCategory(c.label, locale)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Footer hints ─────────────────────────────────── */}
        <div className="sc-footer">
          <span><kbd>↑↓</kbd> {locale === 'ar' ? 'تنقل' : 'Navigate'}</span>
          <span><kbd>Enter</kbd> {locale === 'ar' ? 'فتح' : 'Open'}</span>
          <span><kbd>Esc</kbd> {locale === 'ar' ? 'إغلاق' : 'Close'}</span>
        </div>
      </div>
    </div>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────

const CAT_EMOJI: Record<string, string> = {
  'Marketing': '📢', 'Content Creation': '✍️', 'Business': '💼', 'Sales': '💰',
  'E-commerce': '🛒', 'Career': '🏆', 'Education': '📚', 'Design': '🎨',
  'Video & Reels': '🎬', 'Productivity': '⚡', 'Automation': '🤖', 'Freelancing': '🎯',
  'Coding & Tech': '💻', 'AI & Machine Learning': '🧠', 'Finance & Investing': '📈',
  'Healthcare & Medical': '🏥', 'Legal & Compliance': '⚖️', 'Real Estate': '🏠',
  'Mental Health': '🧘', 'Personal Development': '🌱', 'Sports & Fitness': '💪',
  'Food & Cooking': '🍳', 'Travel & Tourism': '✈️', 'Gaming': '🎮',
  'Science & Research': '🔬', 'Creative Writing': '📖', 'Image Generation': '🖼️',
};
function categoryEmoji(cat?: string) { return cat ? (CAT_EMOJI[cat] ?? '💡') : '💡'; }

function highlight(text: string, query: string) {
  if (!query.trim()) return text;
  const re = new RegExp(`(${query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(re);
  return (
    <>
      {parts.map((part, i) =>
        re.test(part)
          ? <mark key={i} className="sc-highlight">{part}</mark>
          : part
      )}
    </>
  );
}
