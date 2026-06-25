'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useAppStore } from '@/store/app-store';
import { Icon } from '@/lib/Icon';
import { localizeCategory, localizePromptTitle, localizeValue } from '@/lib/localize';
import { AIAssistantPage } from './AIAssistant';
import type { Prompt } from '@/data/types';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

const COLOR_MAP: Record<string, string> = {
  purple: '#5DD62C', blue: '#5DD62C', cyan: '#5DD62C', green: '#5DD62C',
  gold: '#5DD62C',   orange: '#5DD62C', pink: '#5DD62C', red: '#5DD62C',
};

// Icon per category
const CAT_ICON: Record<string, string> = {
  Marketing: '📢', 'Content Writing': '✍️', Coding: '💻',
  'Image Generation': '🎨', 'Video Scripting': '🎦', Sales: '🎯',
  Email: '📧', 'Research & Analysis': '🔬', 'Social Media': '📱',
  SEO: '📈', 'Business Strategy': '💼', Education: '📚',
  'Customer Service': '💬', Legal: '⚖️', Finance: '💰', General: '✨',
};

interface PromptsOverviewProps {
  categories: Record<string, unknown>;
  jobRoles: Record<string, unknown>;
  goalStats: Record<string, number>;
  totalCount: number;
  useCaseCount: number;
}

export function PromptsOverview({ categories, jobRoles, goalStats, totalCount, useCaseCount }: PromptsOverviewProps) {
  const locale = useLocale();
  const t = useTranslations();
  const { setFilter, setPromptsSubView, engine } = useAppStore();

  // Fetch live count from Supabase via dedicated count API
  const [supabaseCount, setSupabaseCount] = useState<number | null>(null);
  useEffect(() => {
    fetch('/api/count')
      .then(r => r.json())
      .then(data => {
        if (typeof data.total === 'number' && data.total > 0) {
          setSupabaseCount(data.total);
        }
      })
      .catch(() => {/* fallback to local totalCount */});
  }, []);


  const displayTotal = supabaseCount ?? totalCount;

  const catList = Object.entries(
    categories as Record<string, { color: string; description: string; description_ar?: string; goals: string[] }>
  );

  const roleList = Object.entries(
    jobRoles as Record<string, { icon?: string; label?: string; description_en?: string }>
  );
  const roleNames = roleList.map(([name]) => name);
  const roleSet = new Set(roleNames);

  const roleStats = new Map<string, number>();
  if (engine?.db?.length) {
    for (const p of engine.db as Prompt[]) {
      const role = p.job_role;
      if (role && roleSet.has(role)) {
        roleStats.set(role, (roleStats.get(role) ?? 0) + 1);
        continue;
      }
      if (!role && p.tags?.length) {
        const match = p.tags.find((t) => roleSet.has(t));
        if (match) roleStats.set(match, (roleStats.get(match) ?? 0) + 1);
      }
    }
  }

  const safeIcon = (icon?: string) =>
    (icon ?? '').split('"')[0].split(',')[0].trim();

  const industryStats  = engine?.getIndustryStats() ?? {};
  const useCaseStats   = engine?.getUseCaseStats()  ?? {};
  const packStats      = engine?.getPromptPackStats() ?? {};

  const industries = Object.entries(industryStats).slice(0, 12);
  const useCases   = Object.entries(useCaseStats).slice(0, 12);
  const topGoals   = Object.entries(goalStats)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10);
  const topRoles   = roleList
    .map(([name, data]) => ({
      name,
      icon: safeIcon((data as { icon?: string }).icon),
      count: roleStats.get(name) ?? 0,
    }))
    .filter((role) => role.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // ── Prompt Packs from taxonomy ───────────────────────────────
  // We compute packs dynamically from packStats
  const topPacks = Object.entries(packStats)
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 8);

  return (
    <div className="pov-wrap">

      {/* ── AI Search Hero ──────────────────────────────── */}
      <div className="pov-ai-hero">
        <div className="pov-ai-hero-badge">
          <Icon name="sparkles" size={13} />
          {locale === 'ar' ? 'مساعد ذكاء اصطناعي' : 'AI Prompt Assistant'}
        </div>
        <h2 className="pov-ai-hero-title">
          {locale === 'ar' ? (
            <>ابحث بـ <span className="gradient-text">الذكاء الاصطناعي</span></>
          ) : (
            <>Find Prompts with <span className="gradient-text">AI Search</span></>
          )}
        </h2>
        <p className="pov-ai-hero-sub">
          {locale === 'ar'
            ? 'اكتب ما تحتاجه بأي لغة — سيجد لك الذكاء الاصطناعي أفضل البرومبتات فوراً'
            : 'Type what you need in any language — AI finds the perfect prompts instantly'}
        </p>
        <AIAssistantPage />
      </div>

      {/* ── CTA Bar ─────────────────────────────────────── */}
      <div className="pov-cta-bar">
        <div className="pov-cta-text">
          <strong>{t('pov_ready')}</strong> {t('overview_cta_text')}
        </div>
        <div className="pov-cta-btns">
          <button className="btn btn-primary" onClick={() => setPromptsSubView('browse')}>
            <Icon name="library" size={14} /> {t('browse_all')}
          </button>
          <button className="btn btn-secondary" onClick={() => setPromptsSubView('build')}>
            <Icon name="sparkles" size={14} /> {t('build_prompt')}
          </button>
        </div>
      </div>

      {/* ── Goal Categories ───────────────────────────────── */}
      <div className="pov-section" id="nav-goals">
        <div className="pov-section-header">
          <div>
            <h2 className="pov-section-title">{t('browse_by_goal')}</h2>
            <p className="pov-section-sub">{t('pov_browse_by_goal_sub')}</p>
          </div>
        </div>
        <div className="pov-cats-grid">
          {catList
            .filter(([cat]) => (goalStats[cat] ?? 0) > 0)
            .sort(([a], [b]) => (goalStats[b] ?? 0) - (goalStats[a] ?? 0))
            .map(([cat, data]) => {
              const cnt   = goalStats[cat] ?? 0;
              const catData = data as { color: string; description: string; description_ar?: string; goals?: string[] };
              const goals = (catData.goals ?? []).slice(0, 3);
              const icon  = CAT_ICON[cat] ?? '📌';
              const isLocked = /n8n|workflow/i.test(cat);
              return (
                <div
                  key={cat}
                  className="pov-cat-card"
                  onClick={() => { if (!isLocked) { setFilter('goalCategory', cat); setPromptsSubView('browse'); } }}
                  style={{
                    background: isLocked ? 'rgba(14,14,14,0.9)' : 'rgba(20,20,20,0.8)',
                    border: isLocked ? '1px solid rgba(248,248,248,0.07)' : '1px solid rgba(93,214,44,0.12)',
                    borderRadius: 16,
                    padding: '20px',
                    cursor: isLocked ? 'not-allowed' : 'pointer',
                    transition: 'all 0.22s ease',
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    opacity: isLocked ? 0.6 : 1,
                  }}
                  onMouseEnter={e => {
                    if (!isLocked) {
                      (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(93,214,44,0.35)';
                      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)';
                      (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 32px rgba(93,214,44,0.12)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isLocked) {
                      (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(93,214,44,0.12)';
                      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
                      (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                    }
                  }}
                >
                  {/* Coming Soon overlay badge */}
                  {isLocked && (
                    <div style={{
                      position: 'absolute', top: 10, right: 10,
                      background: 'rgba(248,248,248,0.08)',
                      border: '1px solid rgba(248,248,248,0.14)',
                      borderRadius: 99, padding: '2px 10px',
                      fontSize: 10, fontWeight: 700,
                      color: 'rgba(248,248,248,0.5)',
                      letterSpacing: '.08em',
                      textTransform: 'uppercase',
                    }}>
                      قيد التجهيز
                    </div>
                  )}

                  {/* Top row: icon + count badge */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
                    <div style={{
                      width: 44, height: 44,
                      background: isLocked ? 'rgba(248,248,248,0.04)' : 'rgba(93,214,44,0.08)',
                      border: isLocked ? '1px solid rgba(248,248,248,0.08)' : '1px solid rgba(93,214,44,0.18)',
                      borderRadius: 12,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 22, flexShrink: 0,
                    }}>
                      {icon}
                    </div>
                    {!isLocked && (
                      <div style={{
                        background: 'rgba(93,214,44,0.1)',
                        border: '1px solid rgba(93,214,44,0.22)',
                        borderRadius: 99,
                        padding: '3px 10px',
                        fontSize: 12,
                        fontWeight: 700,
                        color: '#5DD62C',
                      }}>
                        {cnt.toLocaleString()}
                      </div>
                    )}
                  </div>

                  {/* Category name */}
                  <div style={{
                    fontSize: 15, fontWeight: 700, color: isLocked ? 'rgba(248,248,248,0.4)' : '#F8F8F8',
                    marginBottom: 8, letterSpacing: '-0.01em',
                  }}>
                    {localizeCategory(cat, locale)}
                  </div>

                  {/* Description */}
                  <p style={{
                    fontSize: 12.5, color: 'var(--text-muted)',
                    lineHeight: 1.55, margin: 0, marginBottom: 14,
                    display: '-webkit-box', WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  }}>
                    {locale === 'ar' ? catData.description_ar ?? catData.description : catData.description}
                  </p>

                  {/* Goal chips */}
                  {goals.length > 0 && !isLocked && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 14 }}>
                      {goals.map((g, i) => (
                        <span key={i} style={{
                          fontSize: 10.5, padding: '2px 8px',
                          background: 'rgba(248,248,248,0.05)',
                          border: '1px solid rgba(248,248,248,0.08)',
                          borderRadius: 99, color: 'var(--text-secondary)',
                        }}>
                          {localizeValue(g, locale)}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* CTA */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 5,
                    fontSize: 12,
                    color: isLocked ? 'rgba(248,248,248,0.3)' : '#5DD62C',
                    fontWeight: 600, marginTop: 'auto',
                  }}>
                    {isLocked
                      ? <><span>⏳</span> متوفرة قريباً</>
                      : <><Icon name="arrowRight" size={13} />{t('pov_explore_n_prompts', { count: cnt })}</>
                    }
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* ── Top Goals chips ──────────────────────────────── */}
      {topGoals.length > 0 && (
        <div className="pov-section">
          <div className="pov-section-header">
            <div>
              <h2 className="pov-section-title">{t('pov_top_goals')}</h2>
              <p className="pov-section-sub">{t('pov_top_goals_sub')}</p>
            </div>
          </div>
          <div className="pov-usecase-grid">
            {topGoals.map(([cat, count]) => (
              <button
                key={cat}
                className="pov-usecase-chip"
                onClick={() => { setFilter('goalCategory', cat); setPromptsSubView('browse'); }}
              >
                <span>{localizeCategory(cat, locale)}</span>
                <span className="pov-usecase-count">{count}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Browse by Role ───────────────────────────────── */}
      {topRoles.length > 0 && (
        <div className="pov-section" id="nav-roles">
          <div className="pov-section-header">
            <div>
              <h2 className="pov-section-title">{t('pov_browse_by_role')}</h2>
              <p className="pov-section-sub">{t('pov_browse_by_role_sub')}</p>
            </div>
          </div>
          <div className="pov-usecase-grid">
            {topRoles.map((role) => (
              <button
                key={role.name}
                className="pov-usecase-chip"
                onClick={() => { setFilter('jobRole', role.name); setPromptsSubView('browse'); }}
              >
                <span>{role.icon ? `${role.icon} ` : ''}{localizeValue(role.name, locale)}</span>
                <span className="pov-usecase-count">{role.count}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Browse by Industry ───────────────────────────── */}
      {industries.length > 0 && (
        <div className="pov-section" id="nav-industry">
          <div className="pov-section-header">
            <div>
              <h2 className="pov-section-title">{t('pov_browse_by_industry')}</h2>
              <p className="pov-section-sub">{t('pov_browse_by_industry_sub')}</p>
            </div>
          </div>
          <div className="pov-cats-grid">
            {industries.map(([industry, count]) => (
              <div
                key={industry}
                className="pov-cat-card"
                onClick={() => { setFilter('industry', industry); setPromptsSubView('browse'); }}
              >
                <div className="pov-cat-top">
                  <div className="pov-cat-dot" style={{ background: '#60a5fa' }} />
                  <div className="pov-cat-name">{localizeValue(industry, locale)}</div>
                  <div className="pov-cat-count" style={{ color: '#60a5fa' }}>{count}</div>
                </div>
                <p className="pov-cat-desc">
                  {locale === 'ar'
                    ? `برومبتات مبنية على النتائج في ${localizeValue(industry, locale)}.`
                    : `Outcome-driven prompts for ${industry}.`}
                </p>
                <div className="pov-cat-arrow">
                  <Icon name="arrowRight" size={13} /> {t('pov_explore_n_prompts', { count })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Browse by Use Case ───────────────────────────── */}
      {useCases.length > 0 && (
        <div className="pov-section" id="nav-use-cases">
          <div className="pov-section-header">
            <div>
              <h2 className="pov-section-title">{t('pov_browse_by_usecase')}</h2>
              <p className="pov-section-sub">{t('pov_browse_by_usecase_sub')}</p>
            </div>
          </div>
          <div className="pov-usecase-grid">
            {useCases.map(([useCase, count]) => (
              <button
                key={useCase}
                className="pov-usecase-chip"
                onClick={() => { setFilter('useCase', useCase); setPromptsSubView('browse'); }}
              >
                <span>{localizeValue(useCase, locale)}</span>
                <span className="pov-usecase-count">{count}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Prompt Packs ────────────────────────────────── */}
      {topPacks.length > 0 && (
        <div className="pov-section" id="nav-packs">
          <div className="pov-section-header">
            <div>
              <h2 className="pov-section-title">{t('pov_prompt_packs')}</h2>
              <p className="pov-section-sub">{t('pov_prompt_packs_sub')}</p>
            </div>
          </div>
          <div className="pov-pack-grid">
            {topPacks.map(([packName, count]) => (
              <div
                key={packName}
                className="pov-pack-card"
                onClick={() => { setFilter('promptPack', packName); setPromptsSubView('browse'); }}
              >
                <div className="pov-pack-name">{localizeValue(packName, locale)}</div>
                <div className="pov-pack-count">{t('pov_n_prompts', { count })}</div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
