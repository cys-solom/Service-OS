'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useLocale } from 'next-intl';
import { useAppStore } from '@/store/app-store';
import { Icon } from '@/lib/Icon';
import { parseIntent } from '@/lib/ai-intent';
import { PromptCard } from './PromptCard';
import type { SearchEngine } from '@/lib/search-engine';
import type { Prompt } from '@/data/types';
import type { SearchResult } from '@/lib/supabase';

// ── Suggestion pills ──────────────────────────────────────────────
const PILLS = [
  { ar: '🎬 سكريبت تيك توك فيروسي', en: '🎬 Viral TikTok script' },
  { ar: '📢 إعلان فيسبوك مبيعات',   en: '📢 Facebook sales ad' },
  { ar: '✍️ كابشن انستجرام',        en: '✍️ Instagram caption' },
  { ar: '📧 تسلسل إيميلات',         en: '📧 Email sequence' },
  { ar: '💼 خطة أعمال SaaS',        en: '💼 SaaS business plan' },
  { ar: '🤖 أتمتة سير عمل',         en: '🤖 Automate a workflow' },
  { ar: '📚 خطة مذاكرة',            en: '📚 Study plan' },
  { ar: '🛒 وصف منتج',              en: '🛒 Product description' },
  { ar: '🎯 استراتيجية تسويق',      en: '🎯 Marketing strategy' },
  { ar: '💻 مراجعة كود',            en: '💻 Code review' },
  { ar: '🖊️ سيرة ذاتية',           en: '🖊️ Resume / CV' },
  { ar: '🎤 خطاب مبيعات',          en: '🎤 Sales pitch' },
];

// ── Smart search core ─────────────────────────────────────────────

function smartSearch(engine: SearchEngine, rawQuery: string): Prompt[] {
  const intent = parseIntent(rawQuery);

  // Build a scored pool from multiple search passes
  const scored = new Map<string, { prompt: Prompt; score: number }>();

  const addResult = (prompts: Prompt[], baseScore: number) => {
    prompts.forEach((p, i) => {
      const existing = scored.get(p.id);
      const s = baseScore - i * 0.1; // rank decay
      if (!existing || existing.score < s) {
        scored.set(p.id, { prompt: p, score: s });
      }
    });
  };

  // Pass 1 — intent-translated query (highest priority)
  if (intent.query) {
    addResult(engine.getSuggestions(intent.query, 200), 100);
  }

  // Pass 2 — raw user text (catches what intent missed)
  addResult(engine.getSuggestions(rawQuery, 150), 80);

  // Pass 3 — individual words from raw query
  const words = rawQuery.trim().split(/\s+/).filter(w => w.length > 1);
  for (const word of words) {
    addResult(engine.getSuggestions(word, 80), 50);
  }

  // Pass 4 — category fill if we detected one
  if (intent.category) {
    addResult(engine.getFeatured(60, intent.category), 30);
  }

  // Sort by composite score
  let results = [...scored.values()]
    .sort((a, b) => b.score - a.score)
    .map(v => v.prompt);

  // Apply tool filter (soft — only if enough results)
  if (intent.tool && results.length > 12) {
    const toolFiltered = results.filter(
      p => p.primary_tool === intent.tool || (p.full_tool_stack ?? []).includes(intent.tool!)
    );
    if (toolFiltered.length >= 6) results = toolFiltered;
  }

  // Apply difficulty filter (soft)
  if (intent.difficulty && results.length > 12) {
    const diffFiltered = results.filter(p => p.difficulty_level === intent.difficulty);
    if (diffFiltered.length >= 6) results = diffFiltered;
  }

  // Fallback
  if (results.length === 0) {
    results = engine.getFeatured(24);
  }

  return results;
}

// ── Component ─────────────────────────────────────────────────────

export function AIAssistantPage() {
  const locale  = useLocale();
  const { engine, setFilter, resetFilters, setPromptsSubView, handleSearch } = useAppStore();
  const isRtl = locale === 'ar';

  const [query,   setQuery]   = useState('');
  const [results, setResults] = useState<Prompt[] | null>(null); // null = not searched yet
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [intent,  setIntent]  = useState<ReturnType<typeof parseIntent> | null>(null);

  const inputRef   = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Focus on mount
  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 80); }, []);

  // ── Core search — Supabase first, in-memory fallback ─────────────
  const doSearch = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;

    setLoading(true);
    setSearched(false);

    const parsedIntent = parseIntent(trimmed);
    setIntent(parsedIntent);

    try {
      // ① Try Supabase first (has 6,349 prompts)
      const params = new URLSearchParams({ q: trimmed, limit: '24' });
      if (parsedIntent.category) params.set('category', parsedIntent.category);
      if (parsedIntent.tool)     params.set('tool', parsedIntent.tool);
      if (parsedIntent.difficulty) params.set('difficulty', parsedIntent.difficulty);

      const res  = await fetch(`/api/search?${params}`);
      const json = await res.json() as { data: SearchResult[] };

      if (json.data && json.data.length > 0) {
        // Map SearchResult → Prompt shape for PromptCard compatibility
        const mapped = json.data.map(r => ({
          ...r,
          domain:    r.goal_category ?? '',
          prompt_en: '',  // not fetched in list view
          variables: [],
        } as unknown as Prompt));
        setResults(mapped);
      } else if (engine) {
        // ② Fallback to in-memory engine
        setResults(smartSearch(engine, trimmed));
      } else {
        setResults([]);
      }
    } catch {
      // ② Fallback to in-memory engine on any error
      if (engine) setResults(smartSearch(engine, trimmed));
      else setResults([]);
    }

    setLoading(false);
    setSearched(true);

    // Smooth scroll to results
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }, [engine]);

  const handleSubmit = useCallback(() => {
    if (query.trim() && !loading) doSearch(query);
  }, [query, loading, doSearch]);

  const handleClear = useCallback(() => {
    setQuery('');
    setResults(null);
    setSearched(false);
    setIntent(null);
    inputRef.current?.focus();
  }, []);

  const handleViewInBrowse = useCallback(() => {
    if (!query.trim()) return;
    resetFilters();
    const parsed = parseIntent(query);
    if (parsed.category) setFilter('goalCategory', parsed.category);
    handleSearch(query);
    setPromptsSubView('browse');
  }, [query, resetFilters, setFilter, handleSearch, setPromptsSubView]);

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div className="ais-root" dir={isRtl ? 'rtl' : 'ltr'}>

      {/* ── Search input ────────────────────────────────────────── */}
      <div className="ais-search-wrap">
        <div className={`ais-search-box ${loading ? 'ais-search-box--loading' : ''} ${searched ? 'ais-search-box--focused' : ''}`}>
          <span className="ais-search-icon">
            {loading
              ? <span className="ais-spin">⟳</span>
              : <Icon name="search" size={20} />
            }
          </span>

          <input
            ref={inputRef}
            id="ai-smart-search"
            type="text"
            className="ais-search-input"
            placeholder={
              isRtl
                ? 'مثلاً: "سكريبت تيك توك للمبيعات" أو "خطة تسويق لمتجر إلكتروني"…'
                : 'e.g. "viral TikTok script for sales" or "marketing plan for an online store"…'
            }
            value={query}
            onChange={e => {
              const val = e.target.value;
              setQuery(val);
              // When user clears the input manually → reset to suggestions
              if (!val.trim()) {
                setResults(null);
                setSearched(false);
                setIntent(null);
              }
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); handleSubmit(); }
              if (e.key === 'Escape' && searched) handleClear();
            }}
            autoComplete="off"
            spellCheck={false}
            dir={isRtl ? 'rtl' : 'ltr'}
          />

          {query && (
            <button className="ais-clear" onClick={handleClear} aria-label="Clear">
              <Icon name="close" size={14} />
            </button>
          )}

          <button
            className={`ais-btn ${query.trim() ? 'ais-btn--active' : ''}`}
            onClick={handleSubmit}
            disabled={!query.trim() || loading}
          >
            {loading
              ? (isRtl ? 'جاري البحث…' : 'Searching…')
              : (isRtl ? 'بحث' : 'Search')
            }
            {!loading && <Icon name="arrowRight" size={14} />}
          </button>
        </div>
      </div>

      {/* ── Suggestion pills — only before first search ─────────── */}
      {!searched && !loading && (
        <div className="ais-pills">
          {PILLS.map(p => (
            <button
              key={p.en}
              className="ais-pill"
              onClick={() => {
                const text = isRtl ? p.ar : p.en;
                const clean = text.replace(/^[\p{Emoji}\s]+/u, '').trim();
                setQuery(clean);
                doSearch(clean);
              }}
            >
              {isRtl ? p.ar : p.en}
            </button>
          ))}
        </div>
      )}

      {/* ── Results ─────────────────────────────────────────────── */}
      {searched && results !== null && (
        <div className="ais-results-section" ref={resultsRef}>

          {/* Results header */}
          <div className="ais-results-header">
            <div className="ais-results-meta">
              <span className="ais-results-count">
                {results.length > 0
                  ? (isRtl
                    ? `✨ وجدنا ${results.length.toLocaleString()} برومبت`
                    : `✨ Found ${results.length.toLocaleString()} prompts`)
                  : (isRtl ? '😕 لا توجد نتائج' : '😕 No results found')}
              </span>
              {intent?.category && (
                <span className="ais-results-cat-badge">
                  {intent.category}
                </span>
              )}
              {intent?.tool && (
                <span className="ais-results-tool-badge">
                  {intent.tool}
                </span>
              )}
            </div>
            <div className="ais-results-actions">
              <button className="ais-results-browse-btn" onClick={handleViewInBrowse}>
                <Icon name="library" size={13} />
                {isRtl ? 'عرض في المكتبة مع الفلاتر' : 'Open in Library with filters'}
                <Icon name="arrowRight" size={12} />
              </button>
              <button className="ais-results-reset-btn" onClick={handleClear}>
                {isRtl ? 'بحث جديد' : 'New search'}
              </button>
            </div>
          </div>

          {/* No results */}
          {results.length === 0 && (
            <div className="ais-empty">
              <div className="ais-empty-icon">🔍</div>
              <div className="ais-empty-title">
                {isRtl ? 'لم نجد برومبتات لهذا البحث' : 'No prompts found for this search'}
              </div>
              <div className="ais-empty-sub">
                {isRtl
                  ? 'جرب كلمات مختلفة أو أوسع — المحرك يدعم العربي والإنجليزي'
                  : 'Try different or broader keywords — the engine supports Arabic & English'}
              </div>
              <div className="ais-pills" style={{ justifyContent: 'center', marginTop: 16 }}>
                {PILLS.slice(0, 6).map(p => (
                  <button key={p.en} className="ais-pill"
                    onClick={() => {
                      const text = isRtl ? p.ar : p.en;
                      const clean = text.replace(/^[\p{Emoji}\s]+/u, '').trim();
                      setQuery(clean); doSearch(clean);
                    }}>
                    {isRtl ? p.ar : p.en}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Full results grid — uses the same PromptCard as Browse */}
          {results.length > 0 && (
            <div id="ai-results-grid">
              {results.map((p, i) => (
                <PromptCard
                  key={p.id}
                  prompt={p}
                  viewMode="grid"
                  query={intent?.query ?? query}
                  index={i}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
