'use client';

import { useRef, useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useAppStore } from '@/store/app-store';
import { Icon } from '@/lib/Icon';
import { localizeCategory, localizeValue } from '@/lib/localize';
import { TIME_SAVED_OPTIONS } from '@/data/taxonomy';

const COLOR_MAP: Record<string, string> = {
  purple: '#5DD62C', blue: '#60a5fa', cyan: '#22d3ee', green: '#4ade80',
  gold: '#fbbf24', orange: '#fb923c', pink: '#5DD62C', red: '#f87171',
};

interface FilterBarProps {
  categories: Record<string, unknown>;
  jobRoles: Record<string, unknown>;
}

export function FilterBar({ categories, jobRoles }: FilterBarProps) {
  const locale = useLocale();
  const t = useTranslations();
  const { setFilter, resetFilters, viewMode, setViewMode, results, engine } = useAppStore();
  const filters = engine?.getFilters() ?? {
    query: '', goalCategory: 'all', jobRole: 'all', tool: 'all', sortBy: 'quality',
    industry: 'all', useCase: 'all', outputType: 'all', userType: 'all',
    promptPack: 'all', workflowType: 'all', bestFor: 'all', difficulty: 'all', timeSaved: 'all',
    beginnerFriendly: 'all', trending: 'all', mostPopular: 'all', qualityScore: 'all',
  };

  // Live count from Supabase
  const [supabaseTotal, setSupabaseTotal] = useState<number | null>(null);
  useEffect(() => {
    fetch('/api/count')
      .then(r => r.json())
      .then(d => { if (typeof d.total === 'number' && d.total > 0) setSupabaseTotal(d.total); })
      .catch(() => {});
  }, []);

  const toolStats = engine?.getToolStats() ?? {};
  const goalStats = engine?.getGoalCategoryStats() ?? {};
  const industryStats = engine?.getIndustryStats() ?? {};
  const useCaseStats = engine?.getUseCaseStats() ?? {};
  const packStats = engine?.getPromptPackStats() ?? {};
  const workflowStats = engine?.getWorkflowStats() ?? {};
  const outputStats = engine?.getOutputTypeStats() ?? {};
  const toolList = Object.keys(toolStats).sort();
  const industryList = Object.keys(industryStats).sort();
  const useCaseList = Object.keys(useCaseStats).sort();
  const packList = Object.keys(packStats).sort();
  const workflowList = Object.keys(workflowStats).sort();
  const outputList = Object.keys(outputStats).sort();
  const roleList = Object.entries(jobRoles as Record<string, { icon: string; label: string; description_en?: string; description_ar?: string }>);

  // Extract emoji-only from raw icon strings like: `🔊", color: "purple`
  const safeIcon = (raw?: string): string =>
    (raw ?? '').split('"')[0].split(',')[0].trim();

  // Build localized options from translation keys
  const SORT_OPTIONS = [
    { value: 'quality',   label: t('fb_sort_best') },
    { value: 'alpha',     label: t('fb_sort_az') },
    { value: 'domain',    label: t('fb_sort_category') },
    { value: 'time',      label: t('fb_sort_time') },
    { value: 'practical', label: t('fb_sort_useful') },
    { value: 'popular',   label: t('fb_sort_popular') },
  ];

  const DIFFICULTY_OPTIONS = [
    { value: 'all',          label: t('fb_all_difficulty') },
    { value: 'Beginner',     label: locale === 'ar' ? 'مبتدئ' : 'Beginner' },
    { value: 'Intermediate', label: locale === 'ar' ? 'متوسط' : 'Intermediate' },
    { value: 'Advanced',     label: locale === 'ar' ? 'متقدم' : 'Advanced' },
  ];

  const QUALITY_OPTIONS = [
    { value: 'all', label: t('fb_any_quality') },
    { value: '3',   label: t('fb_stars', { n: 3 }) },
    { value: '4',   label: t('fb_stars', { n: 4 }) },
    { value: '5',   label: t('fb_stars', { n: 5 }) },
  ];

  const BOOL_FILTERS = [
    { key: 'beginnerFriendly', label: t('fb_beginner_friendly') },
    { key: 'trending',         label: t('fb_trending') },
    { key: 'mostPopular',      label: t('fb_most_popular') },
  ];

  const [openDrop, setOpenDrop] = useState<string | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  // Outside click closes dropdowns
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenDrop(null);
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  // Smart scroll hide/show
  useEffect(() => {
    const mc = document.getElementById('main-content');
    const fb = barRef.current;
    if (!mc || !fb) return;
    let lastY = mc.scrollTop, ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const curr = mc.scrollTop, diff = curr - lastY;
          if (curr > 80) {
            if (diff > 5) fb.classList.add('fbp-hidden');
            else if (diff < -5) fb.classList.remove('fbp-hidden');
          } else {
            fb.classList.remove('fbp-hidden');
          }
          lastY = curr; ticking = false;
        });
        ticking = true;
      }
    };
    mc.addEventListener('scroll', onScroll, { passive: true });
    return () => mc.removeEventListener('scroll', onScroll);
  }, []);

  const hasActive = filters.goalCategory !== 'all' || filters.jobRole !== 'all'
    || filters.tool !== 'all' || !!filters.query || filters.industry !== 'all'
    || filters.useCase !== 'all' || filters.outputType !== 'all' || filters.userType !== 'all'
  || filters.promptPack !== 'all' || filters.workflowType !== 'all'
  || filters.bestFor !== 'all' || filters.difficulty !== 'all' || filters.timeSaved !== 'all'
  || filters.beginnerFriendly !== 'all' || filters.trending !== 'all'
  || filters.mostPopular !== 'all' || filters.qualityScore !== 'all';

  const toggle = (key: string) => setOpenDrop(openDrop === key ? null : key);

  const localCount = engine ? (engine as unknown as { db: unknown[] }).db?.length ?? results.length : results.length;
  const totalCount = supabaseTotal ?? localCount;

  return (
    <div id="filter-bar" className="fbp" ref={barRef}>
      {/* ── ROW 1: Category Tabs ──────────────────────────────── */}
      <div className="fbp-tabs-row">
        <div className="fbp-tabs">
          {/* All tab */}
          <button
            className={`fbp-tab ${filters.goalCategory === 'all' ? 'fbp-tab--active' : ''}`}
            style={{ '--tab-color': '#5DD62C' } as React.CSSProperties}
            onClick={() => setFilter('goalCategory', 'all')}
          >
            <span className="fbp-tab-dot" style={{ background: '#5DD62C' }} />
            <span className="fbp-tab-name">{t('filter_all')}</span>
            <span className="fbp-tab-count">{totalCount}</span>
          </button>

          {/* Dynamic tabs from REAL database stats — sorted by count desc */}
          {Object.entries(goalStats)
            .filter(([, cnt]) => (cnt as number) > 0)
            .sort(([, a], [, b]) => (b as number) - (a as number))
            .map(([cat, cnt]) => {
              // Try to find color from static categories (case-insensitive)
              const staticKey = Object.keys(categories).find(
                k => k.toLowerCase() === cat.toLowerCase()
              );
              const col = staticKey
                ? (COLOR_MAP[(categories[staticKey] as { color?: string })?.color ?? ''] ?? '#5DD62C')
                : '#5DD62C';
              const active = filters.goalCategory === cat;
              return (
                <button
                  key={cat}
                  className={`fbp-tab ${active ? 'fbp-tab--active' : ''}`}
                  style={{ '--tab-color': col } as React.CSSProperties}
                  onClick={() => setFilter('goalCategory', cat)}
                >
                  <span className="fbp-tab-dot" style={{ background: col }} />
                  <span className="fbp-tab-name">{localizeCategory(cat, locale)}</span>
                  <span className="fbp-tab-count">{(cnt as number).toLocaleString()}</span>
                </button>
              );
            })}
        </div>
      </div>

      {/* ── ROW 2: Toolbar ───────────────────────────────────────── */}
      <div className="fbp-toolbar">
        {/* Left — active filter chips */}
        <div className="fbp-toolbar-left">
          {hasActive && (
            <>
              <span style={{ fontSize: 11, color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Icon name="filter" size={11} /> {t('active_filters')}
              </span>
              {filters.goalCategory !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('goalCategory', 'all')}>
                  <Icon name="target" size={11} /> {localizeCategory(filters.goalCategory, locale)} <Icon name="close" size={10} />
                </button>
              )}
              {filters.jobRole !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('jobRole', 'all')}>
                  <Icon name="user" size={11} /> {localizeValue(filters.jobRole, locale)} <Icon name="close" size={10} />
                </button>
              )}
              {filters.tool !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('tool', 'all')}>
                  <Icon name="robot" size={11} /> {filters.tool} <Icon name="close" size={10} />
                </button>
              )}
              {filters.industry !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('industry', 'all')}>
                  <Icon name="briefcase" size={11} /> {localizeValue(filters.industry, locale)} <Icon name="close" size={10} />
                </button>
              )}
              {filters.useCase !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('useCase', 'all')}>
                  <Icon name="workflow" size={11} /> {localizeValue(filters.useCase, locale)} <Icon name="close" size={10} />
                </button>
              )}
              {filters.outputType !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('outputType', 'all')}>
                  <Icon name="template" size={11} /> {localizeValue(filters.outputType, locale)} <Icon name="close" size={10} />
                </button>
              )}
              {filters.userType !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('userType', 'all')}>
                  <Icon name="user" size={11} /> {localizeValue(filters.userType, locale)} <Icon name="close" size={10} />
                </button>
              )}
              {filters.promptPack !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('promptPack', 'all')}>
                  <Icon name="sparkles" size={11} /> {filters.promptPack} <Icon name="close" size={10} />
                </button>
              )}
              {filters.workflowType !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('workflowType', 'all')}>
                  <Icon name="workflow" size={11} /> {filters.workflowType} <Icon name="close" size={10} />
                </button>
              )}
              {filters.bestFor !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('bestFor', 'all')}>
                  <Icon name="target" size={11} /> {filters.bestFor} <Icon name="close" size={10} />
                </button>
              )}
              {filters.difficulty !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('difficulty', 'all')}>
                  <Icon name="flag" size={11} /> {DIFFICULTY_OPTIONS.find(d => d.value === filters.difficulty)?.label ?? filters.difficulty} <Icon name="close" size={10} />
                </button>
              )}
              {filters.timeSaved !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('timeSaved', 'all')}>
                  <Icon name="clock" size={11} /> {t('fb_time_chip', { n: filters.timeSaved })} <Icon name="close" size={10} />
                </button>
              )}
              {filters.beginnerFriendly !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('beginnerFriendly', 'all')}>
                  <Icon name="sparkles" size={11} /> {t('fb_beginner_friendly')} <Icon name="close" size={10} />
                </button>
              )}
              {filters.trending !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('trending', 'all')}>
                  <Icon name="rocket" size={11} /> {t('fb_trending')} <Icon name="close" size={10} />
                </button>
              )}
              {filters.mostPopular !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('mostPopular', 'all')}>
                  <Icon name="star" size={11} /> {t('fb_most_popular')} <Icon name="close" size={10} />
                </button>
              )}
              {filters.qualityScore !== 'all' && (
                <button className="fbp-chip" onClick={() => setFilter('qualityScore', 'all')}>
                  <Icon name="star" size={11} /> {t('fb_quality_chip', { n: filters.qualityScore })} <Icon name="close" size={10} />
                </button>
              )}
              {filters.query && (
                <button className="fbp-chip" onClick={() => setFilter('query', '')}>
                  <Icon name="search" size={11} /> &ldquo;{filters.query}&rdquo; <Icon name="close" size={10} />
                </button>
              )}
              <button className="fbp-clear" onClick={resetFilters}>{t('clear_all')}</button>
            </>
          )}
        </div>

        {/* Right — Dropdowns + count + view toggle */}
        <div className="fbp-toolbar-right">
          {/* Role dropdown */}
          <div className="fbp-dropdown">
            <button
              className={`fbp-drop-btn ${filters.jobRole !== 'all' ? 'fbp-drop-btn--active' : ''}`}
              onClick={() => toggle('role')}
            >
              <Icon name="user" size={13} />
              {filters.jobRole === 'all' ? t('fb_all_roles') : localizeValue(filters.jobRole, locale)}
              <Icon name="chevronDown" size={11} />
            </button>
            <div className={`fbp-drop-menu ${openDrop === 'role' ? 'open' : ''}`}>
              <div className="fbp-drop-header">{t('fb_role')}</div>
              {[['all', { label: t('fb_all_roles'), icon: '' }], ...roleList].map(([role, data]) => {
                const r = role as string;
                const d = data as { label?: string; icon?: string };
                const emoji = safeIcon(d.icon);
                return (
                  <button
                    key={r}
                    className={`fbp-drop-item ${filters.jobRole === r ? 'fbp-drop-item--active' : ''}`}
                    onClick={() => { setFilter('jobRole', r); setOpenDrop(null); }}
                  >
                    <span className="fbp-drop-check">
                      {filters.jobRole === r && <Icon name="check" size={12} />}
                    </span>
                    {emoji && <span className="fbp-drop-emoji">{emoji}</span>} {r === 'all' ? t('fb_all_roles') : localizeValue(r, locale)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Advanced filters */}
          <button
            className={`fbp-advanced-btn ${advancedOpen ? 'active' : ''}`}
            onClick={() => setAdvancedOpen((o) => !o)}
          >
            <Icon name="filter" size={13} /> {t('fb_advanced_filters')}
          </button>

          {/* Sort dropdown */}
          <div className="fbp-dropdown">
            <button className="fbp-drop-btn" onClick={() => toggle('sort')}>
              <Icon name="sort" size={13} />
              {SORT_OPTIONS.find((o) => o.value === filters.sortBy)?.label ?? t('fb_sort_best')}
              <Icon name="chevronDown" size={11} />
            </button>
            <div className={`fbp-drop-menu ${openDrop === 'sort' ? 'open' : ''}`}>
              <div className="fbp-drop-header">{t('fb_sort_by')}</div>
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  className={`fbp-drop-item ${filters.sortBy === opt.value ? 'fbp-drop-item--active' : ''}`}
                  onClick={() => { setFilter('sortBy', opt.value); setOpenDrop(null); }}
                >
                  <span className="fbp-drop-check">
                    {filters.sortBy === opt.value && <Icon name="check" size={12} />}
                  </span>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="fbp-divider-v" />

          {/* Result count */}
          <div className="fbp-count">
            <span className="fbp-count-num">{results.length.toLocaleString()}</span>
            <span className="fbp-count-label">{t('fb_results')}</span>
          </div>

          {/* View toggle */}
          <div className="fbp-view-grp">
            <button
              className={`fbp-view-btn ${viewMode === 'grid' ? 'fbp-view-btn--on' : ''}`}
              onClick={() => setViewMode('grid')}
              title={t('fb_grid_view')}
            >
              <Icon name="grid" size={14} />
            </button>
            <button
              className={`fbp-view-btn ${viewMode === 'list' ? 'fbp-view-btn--on' : ''}`}
              onClick={() => setViewMode('list')}
              title={t('fb_list_view')}
            >
              <Icon name="list" size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Advanced Filters Panel ───────────────────────────── */}
      {advancedOpen && (
        <div className="fbp-advanced-panel">
          <div className="fbp-advanced-grid">
            {/* Industry */}
            <div className="fbp-dropdown">
              <button
                className={`fbp-drop-btn ${filters.industry !== 'all' ? 'fbp-drop-btn--active' : ''}`}
                onClick={() => toggle('industry')}
              >
                <Icon name="briefcase" size={13} />
                {filters.industry === 'all' ? t('fb_all_industries') : localizeValue(filters.industry, locale)}
                <Icon name="chevronDown" size={11} />
              </button>
              <div className={`fbp-drop-menu ${openDrop === 'industry' ? 'open' : ''}`}>
                <div className="fbp-drop-header">{t('fb_industry')}</div>
                {['all', ...industryList].map((item) => (
                  <button
                    key={item}
                    className={`fbp-drop-item ${filters.industry === item ? 'fbp-drop-item--active' : ''}`}
                    onClick={() => { setFilter('industry', item); setOpenDrop(null); }}
                  >
                    <span className="fbp-drop-check">
                      {filters.industry === item && <Icon name="check" size={12} />}
                    </span>
                    {item === 'all' ? t('fb_all_industries') : localizeValue(item, locale)}
                  </button>
                ))}
              </div>
            </div>

            {/* Use Case */}
            <div className="fbp-dropdown">
              <button
                className={`fbp-drop-btn ${filters.useCase !== 'all' ? 'fbp-drop-btn--active' : ''}`}
                onClick={() => toggle('useCase')}
              >
                <Icon name="workflow" size={13} />
                {filters.useCase === 'all' ? t('fb_all_use_cases') : localizeValue(filters.useCase, locale)}
                <Icon name="chevronDown" size={11} />
              </button>
              <div className={`fbp-drop-menu ${openDrop === 'useCase' ? 'open' : ''}`}>
                <div className="fbp-drop-header">{t('fb_use_case')}</div>
                {['all', ...useCaseList].slice(0, 60).map((item) => (
                  <button
                    key={item}
                    className={`fbp-drop-item ${filters.useCase === item ? 'fbp-drop-item--active' : ''}`}
                    onClick={() => { setFilter('useCase', item); setOpenDrop(null); }}
                  >
                    <span className="fbp-drop-check">
                      {filters.useCase === item && <Icon name="check" size={12} />}
                    </span>
                    {item === 'all' ? t('fb_all_use_cases') : localizeValue(item, locale)}
                  </button>
                ))}
              </div>
            </div>

            {/* Output Type */}
            <div className="fbp-dropdown">
              <button
                className={`fbp-drop-btn ${filters.outputType !== 'all' ? 'fbp-drop-btn--active' : ''}`}
                onClick={() => toggle('outputType')}
              >
                <Icon name="template" size={13} />
                {filters.outputType === 'all' ? t('fb_all_output_types') : localizeValue(filters.outputType, locale)}
                <Icon name="chevronDown" size={11} />
              </button>
              <div className={`fbp-drop-menu ${openDrop === 'outputType' ? 'open' : ''}`}>
                <div className="fbp-drop-header">{t('fb_output_type')}</div>
                {['all', ...outputList].map((item) => (
                  <button
                    key={item}
                    className={`fbp-drop-item ${filters.outputType === item ? 'fbp-drop-item--active' : ''}`}
                    onClick={() => { setFilter('outputType', item); setOpenDrop(null); }}
                  >
                    <span className="fbp-drop-check">
                      {filters.outputType === item && <Icon name="check" size={12} />}
                    </span>
                    {item === 'all' ? t('fb_all_output_types') : localizeValue(item, locale)}
                  </button>
                ))}
              </div>
            </div>

            {/* User Type */}
            <div className="fbp-dropdown">
              <button
                className={`fbp-drop-btn ${filters.userType !== 'all' ? 'fbp-drop-btn--active' : ''}`}
                onClick={() => toggle('userType')}
              >
                <Icon name="user" size={13} />
                {filters.userType === 'all' ? t('fb_all_user_types') : localizeValue(filters.userType, locale)}
                <Icon name="chevronDown" size={11} />
              </button>
              <div className={`fbp-drop-menu ${openDrop === 'userType' ? 'open' : ''}`}>
                <div className="fbp-drop-header">{t('fb_user_type')}</div>
                {[['all', { label: t('fb_all_user_types'), icon: '' }], ...roleList].map(([role, data]) => {
                  const r = role as string;
                  const d = data as { label?: string; icon?: string };
                  const emoji = safeIcon(d.icon);
                  return (
                    <button
                      key={r}
                      className={`fbp-drop-item ${filters.userType === r ? 'fbp-drop-item--active' : ''}`}
                      onClick={() => { setFilter('userType', r); setOpenDrop(null); }}
                    >
                      <span className="fbp-drop-check">
                        {filters.userType === r && <Icon name="check" size={12} />}
                      </span>
                      {emoji && <span className="fbp-drop-emoji">{emoji}</span>} {r === 'all' ? t('fb_all_user_types') : localizeValue(r, locale)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prompt Pack */}
            <div className="fbp-dropdown">
              <button
                className={`fbp-drop-btn ${filters.promptPack !== 'all' ? 'fbp-drop-btn--active' : ''}`}
                onClick={() => toggle('promptPack')}
              >
                <Icon name="sparkles" size={13} />
                {filters.promptPack === 'all' ? t('fb_all_prompt_packs') : filters.promptPack}
                <Icon name="chevronDown" size={11} />
              </button>
              <div className={`fbp-drop-menu ${openDrop === 'promptPack' ? 'open' : ''}`}>
                <div className="fbp-drop-header">{t('fb_prompt_pack')}</div>
                {['all', ...packList].map((item) => (
                  <button
                    key={item}
                    className={`fbp-drop-item ${filters.promptPack === item ? 'fbp-drop-item--active' : ''}`}
                    onClick={() => { setFilter('promptPack', item); setOpenDrop(null); }}
                  >
                    <span className="fbp-drop-check">
                      {filters.promptPack === item && <Icon name="check" size={12} />}
                    </span>
                    {item === 'all' ? t('fb_all_prompt_packs') : item}
                  </button>
                ))}
              </div>
            </div>

            {/* Workflow Type */}
            <div className="fbp-dropdown">
              <button
                className={`fbp-drop-btn ${filters.workflowType !== 'all' ? 'fbp-drop-btn--active' : ''}`}
                onClick={() => toggle('workflowType')}
              >
                <Icon name="workflow" size={13} />
                {filters.workflowType === 'all' ? t('fb_all_workflows') : localizeValue(filters.workflowType, locale)}
                <Icon name="chevronDown" size={11} />
              </button>
              <div className={`fbp-drop-menu ${openDrop === 'workflowType' ? 'open' : ''}`}>
                <div className="fbp-drop-header">{t('fb_workflow_type')}</div>
                {['all', ...workflowList].map((item) => (
                  <button
                    key={item}
                    className={`fbp-drop-item ${filters.workflowType === item ? 'fbp-drop-item--active' : ''}`}
                    onClick={() => { setFilter('workflowType', item); setOpenDrop(null); }}
                  >
                    <span className="fbp-drop-check">
                      {filters.workflowType === item && <Icon name="check" size={12} />}
                    </span>
                    {item === 'all' ? t('fb_all_workflows') : localizeValue(item, locale)}
                  </button>
                ))}
              </div>
            </div>

            {/* Best For */}
            <div className="fbp-dropdown">
              <button
                className={`fbp-drop-btn ${filters.bestFor !== 'all' ? 'fbp-drop-btn--active' : ''}`}
                onClick={() => toggle('bestFor')}
              >
                <Icon name="target" size={13} />
                {filters.bestFor === 'all' ? t('fb_best_for') : localizeValue(filters.bestFor, locale)}
                <Icon name="chevronDown" size={11} />
              </button>
              <div className={`fbp-drop-menu ${openDrop === 'bestFor' ? 'open' : ''}`}>
                <div className="fbp-drop-header">{t('fb_best_for')}</div>
                {['all', ...useCaseList].slice(0, 60).map((item) => (
                  <button
                    key={item}
                    className={`fbp-drop-item ${filters.bestFor === item ? 'fbp-drop-item--active' : ''}`}
                    onClick={() => { setFilter('bestFor', item); setOpenDrop(null); }}
                  >
                    <span className="fbp-drop-check">
                      {filters.bestFor === item && <Icon name="check" size={12} />}
                    </span>
                    {item === 'all' ? t('fb_all') : localizeValue(item, locale)}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty */}
            <div className="fbp-dropdown">
              <button
                className={`fbp-drop-btn ${filters.difficulty !== 'all' ? 'fbp-drop-btn--active' : ''}`}
                onClick={() => toggle('difficulty')}
              >
                <Icon name="flag" size={13} />
                {filters.difficulty === 'all'
                  ? t('fb_all_difficulty')
                  : DIFFICULTY_OPTIONS.find(d => d.value === filters.difficulty)?.label ?? filters.difficulty}
                <Icon name="chevronDown" size={11} />
              </button>
              <div className={`fbp-drop-menu ${openDrop === 'difficulty' ? 'open' : ''}`}>
                <div className="fbp-drop-header">{t('fb_difficulty')}</div>
                {DIFFICULTY_OPTIONS.map((item) => (
                  <button
                    key={item.value}
                    className={`fbp-drop-item ${filters.difficulty === item.value ? 'fbp-drop-item--active' : ''}`}
                    onClick={() => { setFilter('difficulty', item.value); setOpenDrop(null); }}
                  >
                    <span className="fbp-drop-check">
                      {filters.difficulty === item.value && <Icon name="check" size={12} />}
                    </span>
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Saved */}
            <div className="fbp-dropdown">
              <button
                className={`fbp-drop-btn ${filters.timeSaved !== 'all' ? 'fbp-drop-btn--active' : ''}`}
                onClick={() => toggle('timeSaved')}
              >
                <Icon name="clock" size={13} />
                {filters.timeSaved === 'all' ? t('fb_time_saved') : t('fb_time_chip', { n: filters.timeSaved })}
                <Icon name="chevronDown" size={11} />
              </button>
              <div className={`fbp-drop-menu ${openDrop === 'timeSaved' ? 'open' : ''}`}>
                <div className="fbp-drop-header">{t('fb_time_saved')}</div>
                {['all', ...TIME_SAVED_OPTIONS.map((opt) => opt.value)].map((item) => (
                  <button
                    key={item}
                    className={`fbp-drop-item ${filters.timeSaved === item ? 'fbp-drop-item--active' : ''}`}
                    onClick={() => { setFilter('timeSaved', item); setOpenDrop(null); }}
                  >
                    <span className="fbp-drop-check">
                      {filters.timeSaved === item && <Icon name="check" size={12} />}
                    </span>
                    {item === 'all'
                      ? t('fb_any_time')
                      : TIME_SAVED_OPTIONS.find((opt) => opt.value === item)?.label ?? t('fb_time_chip', { n: item })}
                  </button>
                ))}
              </div>
            </div>

            {/* Quality Score */}
            <div className="fbp-dropdown">
              <button
                className={`fbp-drop-btn ${filters.qualityScore !== 'all' ? 'fbp-drop-btn--active' : ''}`}
                onClick={() => toggle('qualityScore')}
              >
                <Icon name="star" size={13} />
                {filters.qualityScore === 'all' ? t('fb_quality_score') : t('fb_stars', { n: filters.qualityScore })}
                <Icon name="chevronDown" size={11} />
              </button>
              <div className={`fbp-drop-menu ${openDrop === 'qualityScore' ? 'open' : ''}`}>
                <div className="fbp-drop-header">{t('fb_quality_score')}</div>
                {QUALITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    className={`fbp-drop-item ${filters.qualityScore === opt.value ? 'fbp-drop-item--active' : ''}`}
                    onClick={() => { setFilter('qualityScore', opt.value); setOpenDrop(null); }}
                  >
                    <span className="fbp-drop-check">
                      {filters.qualityScore === opt.value && <Icon name="check" size={12} />}
                    </span>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Recommended Tool */}
            <div className="fbp-dropdown">
              <button
                className={`fbp-drop-btn ${filters.tool !== 'all' ? 'fbp-drop-btn--active' : ''}`}
                onClick={() => toggle('tool')}
              >
                <Icon name="robot" size={13} />
                {filters.tool === 'all' ? t('fb_recommended_tools') : filters.tool}
                <Icon name="chevronDown" size={11} />
              </button>
              <div className={`fbp-drop-menu ${openDrop === 'tool' ? 'open' : ''}`}>
                <div className="fbp-drop-header">{t('fb_recommended_tool')}</div>
                {['all', ...toolList].map((tool) => (
                  <button
                    key={tool}
                    className={`fbp-drop-item ${filters.tool === tool ? 'fbp-drop-item--active' : ''}`}
                    onClick={() => { setFilter('tool', tool); setOpenDrop(null); }}
                  >
                    <span className="fbp-drop-check">
                      {filters.tool === tool && <Icon name="check" size={12} />}
                    </span>
                    {tool === 'all' ? t('fb_all_tools') : tool}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="fbp-advanced-toggles">
            {BOOL_FILTERS.map((item) => (
              <button
                key={item.key}
                className={`fbp-toggle ${filters[item.key as keyof typeof filters] === 'yes' ? 'active' : ''}`}
                onClick={() => {
                  const next = filters[item.key as keyof typeof filters] === 'yes' ? 'all' : 'yes';
                  setFilter(item.key as keyof typeof filters, next);
                }}
              >
                <Icon name="sparkles" size={12} /> {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
