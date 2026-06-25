'use client';

import { useState, useEffect, useTransition } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useAppStore } from '@/store/app-store';
import { useFavoritesStore } from '@/store/favorites-store';
import { Icon } from '@/lib/Icon';
import { PromptModal } from './PromptModal';
import { FilterBar } from './FilterBar';
import { PromptsOverview } from './PromptsOverview';
import { FavoritesTab } from './FavoritesTab';
import { SearchCommand } from './SearchCommand';
import { VirtualGrid } from './VirtualGrid';
import { PromptBuilder } from './PromptBuilder';
import type { Prompt } from '@/data/types';

export interface LibraryPageProps {
  categories: Record<string, unknown>;
  jobRoles: Record<string, unknown>;
  toolIcons: Record<string, string>;
}

export function LibraryPage({ categories, jobRoles, toolIcons }: LibraryPageProps) {
  // ── Individual selectors — avoids zustand subscription mismatch ────
  const t = useTranslations();
  const promptsSubView = useAppStore(s => s.promptsSubView);
  const setPromptsSubView = useAppStore(s => s.setPromptsSubView);
  const results   = useAppStore(s => s.results);
  const viewMode  = useAppStore(s => s.viewMode);
  const engine    = useAppStore(s => s.engine);
  const resetFilters = useAppStore(s => s.resetFilters);
  const searchOpen   = useAppStore(s => s.searchOpen);
  const openSearch   = useAppStore(s => s.openSearch);
  const closeSearch  = useAppStore(s => s.closeSearch);
  const { saved } = useFavoritesStore();

  const [isPending, startTabTransition] = useTransition();
  const [openPrompt, setOpenPrompt] = useState<Prompt | null>(null);
  const [supabaseTotal, setSupabaseTotal] = useState<number | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const id = (e as CustomEvent).detail as string;
      const p = engine?.getById(id);
      if (p) setOpenPrompt(p);
    };
    window.addEventListener('openPrompt', handler);
    return () => window.removeEventListener('openPrompt', handler);
  }, [engine]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isInput = ['INPUT', 'TEXTAREA'].includes((document.activeElement?.tagName ?? ''));
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); openSearch(); return; }
      if (e.key === '/' && !isInput && !openPrompt) { e.preventDefault(); openSearch(); return; }
      if (e.key === 'Escape' && openPrompt) setOpenPrompt(null);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [openPrompt, openSearch]);

  useEffect(() => {
    fetch('/api/count')
      .then(r => r.json())
      .then(d => { if (typeof d.total === 'number' && d.total > 0) setSupabaseTotal(d.total); })
      .catch(() => {});
  }, []);

  // ── Derived values — computed after all hooks ───────────────────────
  const handleTabChange = (tabId: typeof promptsSubView) => {
    startTabTransition(() => setPromptsSubView(tabId));
  };

  const useCaseCount = Object.keys(engine?.getUseCaseStats() ?? {}).length;
  const localTotal   = results.length;
  const total        = supabaseTotal ?? localTotal;
  const filters      = engine?.getFilters() ?? {
    query: '', goalCategory: 'all', jobRole: 'all', tool: 'all', sortBy: 'quality',
    industry: 'all', useCase: 'all', outputType: 'all', userType: 'all',
    promptPack: 'all', workflowType: 'all', bestFor: 'all', difficulty: 'all', timeSaved: 'all',
    beginnerFriendly: 'all', trending: 'all', mostPopular: 'all', qualityScore: 'all',
  };
  const goalStats = engine?.getGoalCategoryStats() ?? {};

  const TABS = [
    { id: 'overview' as const, icon: 'target',   label: t('prompts_overview') },
    { id: 'browse'   as const, icon: 'library',  label: t('prompts_browse'),  desc: total.toLocaleString() },
    { id: 'build'    as const, icon: 'sparkles', label: t('prompts_builder'), desc: 'RCTOF' },
    { id: 'guide'    as const, icon: 'info',     label: t('prompts_guide'),   desc: 'Tips' },
    { id: 'saved'    as const, icon: 'star',     label: t('prompts_saved'),   desc: saved.length > 0 ? `${saved.length}` : undefined },
  ];

  // ── Single return — skeleton shown conditionally INSIDE return ──────
  return (
    <div id="view-library">

      {/* ── Loading skeleton — shown while engine initialises ── */}
      {!engine && (
        <>
          <div style={{ padding: '24px 24px 12px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="skeleton" style={{ width: 180, height: 28, borderRadius: 8 }} />
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <div className="skeleton" style={{ width: 80, height: 28, borderRadius: 8 }} />
              <div className="skeleton" style={{ width: 80, height: 28, borderRadius: 8 }} />
            </div>
          </div>
          <div style={{ padding: '8px 24px 16px', display: 'flex', gap: 8 }}>
            {[110, 95, 85, 75, 90].map((w, i) => (
              <div key={i} className="skeleton" style={{ width: w, height: 36, borderRadius: 8 }} />
            ))}
          </div>
          <div id="prompts-grid">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="prompt-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12, opacity: 1 - i * 0.07 }}>
                <div className="skeleton" style={{ width: 90,   height: 20, borderRadius: 10 }} />
                <div className="skeleton" style={{ width: '80%', height: 22, borderRadius: 6 }} />
                <div className="skeleton" style={{ width: '65%', height: 22, borderRadius: 6 }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'auto' }}>
                  <div className="skeleton" style={{ width: 70, height: 16, borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ padding: '12px 24px', textAlign: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Loading prompts from vault…</span>
          </div>
        </>
      )}

      {/* ── Full Library — shown once engine is ready ── */}
      {engine && (
        <>
          <SearchCommand open={searchOpen} onClose={closeSearch} />

          <div className="prompts-module-header">
            <div className="pmh-tabs">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  className={`pmh-tab${promptsSubView === tab.id ? ' active' : ''}${isPending && promptsSubView === tab.id ? ' pending' : ''}`}
                  onClick={() => handleTabChange(tab.id)}
                  disabled={isPending}
                >
                  <span className="pmh-tab-icon">
                    <Icon name={tab.id === 'saved' && saved.length > 0 ? 'starFilled' : tab.icon} size={15} />
                  </span>
                  <span className="pmh-tab-label">{tab.label}</span>
                  {isPending && promptsSubView === tab.id && (
                    <span className="pmh-tab-spinner" aria-hidden="true" />
                  )}
                  {!isPending && tab.desc && (
                    <span className={`pmh-tab-desc ${tab.id === 'saved' && saved.length > 0 ? 'saved-badge' : ''}`}>
                      {tab.desc}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {promptsSubView === 'overview' && (
            <div key="overview" className="tab-panel">
              <PromptsOverview
                categories={categories}
                jobRoles={jobRoles}
                goalStats={goalStats}
                totalCount={engine.db.length ?? results.length}
                useCaseCount={useCaseCount}
              />
            </div>
          )}
          {promptsSubView === 'guide' && (
            <div key="guide" className="tab-panel"><PromptGuideInline /></div>
          )}
          {promptsSubView === 'build' && (
            <div key="build" className="tab-panel"><PromptBuilder /></div>
          )}
          {promptsSubView === 'saved' && (
            <div key="saved" className="tab-panel"><FavoritesTab toolIcons={toolIcons} /></div>
          )}

          {promptsSubView === 'browse' && (
            <>
              <FilterBar categories={categories} jobRoles={jobRoles} />
              {results.length > 0 ? (
                <VirtualGrid prompts={results} viewMode={viewMode} query={filters.query} />
              ) : (
                <div id="prompts-grid">
                  <EmptyState onReset={resetFilters} />
                </div>
              )}
            </>
          )}

          {openPrompt && (
            <PromptModal
              key={openPrompt.id}
              prompt={openPrompt}
              onClose={() => setOpenPrompt(null)}
              toolIcons={toolIcons}
            />
          )}

          <footer className="vip-footer">
            <div className="vip-footer-brand">VIP AI Vault by Islam</div>
            <div className="vip-footer-sub">{t('powered_by')}</div>
          </footer>
        </>
      )}
    </div>
  );
}

// ── Empty State ───────────────────────────────────────────────────────────────
function EmptyState({ onReset }: { onReset: () => void }) {
  const { openSearch } = useAppStore();
  const t = useTranslations();
  return (
    <div className="empty-state">
      <div className="empty-state-icon">🔍</div>
      <h3 className="empty-state-title">{t('empty_title')}</h3>
      <p className="empty-state-desc">{t('empty_desc')}</p>
      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <button className="btn btn-primary" onClick={openSearch}>
          <Icon name="search" size={14} /> {t('search')}
        </button>
        <button className="btn btn-secondary" onClick={onReset}>
          {t('clear_all')}
        </button>
      </div>
    </div>
  );
}

// ── Prompt Guide ──────────────────────────────────────────────────────────────
function PromptGuideInline() {
  const t = useTranslations();
  const locale = useLocale();
  const rctof = [
    { letter: 'R', name: 'Role',    color: 'purple', descKey: 'guide_role_desc',    example: locale === 'ar' ? 'أنت خبير تسويق رقمي بخبرة 15 سنة في مجال B2B SaaS...' : 'You are a senior growth marketer with 15 years of B2B SaaS experience...' },
    { letter: 'C', name: 'Context', color: 'blue',   descKey: 'guide_context_desc', example: locale === 'ar' ? 'أطلق منتج SaaS للمستقلين. 200 مستخدم تجريبي، ميزانية 5K$/شهر...' : 'I am launching a SaaS for freelancers. 200 beta users, $5K/month budget...' },
    { letter: 'T', name: 'Task',    color: 'cyan',   descKey: 'guide_task_desc',    example: locale === 'ar' ? 'أنشئ خطة تسويق 90 يوماً: توزيع القنوات، جدول المحتوى، المؤشرات...' : 'Create a 90-day marketing plan: channel breakdown, content calendar, KPIs...' },
    { letter: 'O', name: 'Output',  color: 'green',  descKey: 'guide_output_desc',  example: locale === 'ar' ? 'النتيجة: ملخص → جدول القنوات → قائمة الإجراءات' : 'Return as: Summary → Channel table → Action checklist' },
    { letter: 'F', name: 'Filters', color: 'gold',   descKey: 'guide_filters_desc', example: locale === 'ar' ? 'الأسلوب: احترافي. تجنب المصطلحات. الحد 500 كلمة.' : 'Tone: professional. Avoid jargon. Max 500 words. No generic advice.' },
  ];
  return (
    <div style={{ padding: '32px' }}>
      <div className="guide-hero">
        <div className="guide-hero-badge"><Icon name="sparkles" size={14} /> {t('guide_badge')}</div>
        <h1 className="guide-hero-title">{t('guide_title')}</h1>
        <p className="guide-hero-sub">{t('guide_sub')}</p>
      </div>
      <div className="guide-section">
        <div className="guide-section-header">
          <h2>{t('guide_framework_title')}</h2>
          <p>{t('guide_framework_sub')}</p>
        </div>
        {rctof.map((r) => (
          <div key={r.letter} className={`rctof-card rctof-${r.color}`}>
            <div className="rctof-letter">{r.letter}</div>
            <div className="rctof-content">
              <div className="rctof-name">{r.name}</div>
              <div className="rctof-desc">{t(r.descKey as Parameters<typeof t>[0])}</div>
              <div className="rctof-example">{r.example}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
