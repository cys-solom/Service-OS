'use client';

import { useState, useCallback } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useAppStore } from '@/store/app-store';
import { useFavoritesStore } from '@/store/favorites-store';
import { Icon } from '@/lib/Icon';
import { getPromptDisplay } from '@/lib/prompt-display';
import { localizeCategory, localizePromptOutcome, localizeValue } from '@/lib/localize';
import { addPromptToWorkflow } from '@/lib/workflow-storage';
import type { Prompt } from '@/data/types';

interface PromptCardProps {
  prompt: Prompt;
  viewMode: 'grid' | 'list';
  query: string;
  index: number;
}

export function PromptCard({ prompt: p, viewMode, query, index }: PromptCardProps) {
  const t = useTranslations();
  const locale = useLocale();
  const { showToast } = useAppStore();
  const { isSaved, toggleSave } = useFavoritesStore();
  const [copied, setCopied] = useState(false);
  const saved = isSaved(p.id);

  const highlight = useCallback((text: string) => {
    if (!query.trim()) return text;
    const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(re, '<mark>$1</mark>');
  }, [query]);

  const copy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(p.prompt_en);
      setCopied(true);
      showToast(t('modal_copy_success'), 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Copy failed', 'error');
    }
  };

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleSave(p.id);
    showToast(saved ? 'Removed from saved' : '⭐ Saved!', 'success');
  };

  const handleAddToWorkflow = (e: React.MouseEvent) => {
    e.stopPropagation();
    const result = addPromptToWorkflow(p);
    showToast(
      result === 'exists' ? 'Already in Prompt Collection workflow' : 'Added to Prompt Collection workflow',
      result === 'exists' ? 'info' : 'success'
    );
  };

  const openModal = () => {
    window.dispatchEvent(new CustomEvent('openPrompt', { detail: p.id }));
  };

  const qualityScore = Math.round(p.quality_score ?? 3);
  const qualityColor = qualityScore >= 5 ? '#5DD62C' : qualityScore >= 4 ? '#4ade80' : qualityScore >= 3 ? '#fbbf24' : '#94a3b8';
  const timeSavedLabel = p.time_saved_label ?? (p.time_saved_min ? `${p.time_saved_min}+ min saved` : undefined);
  const display = getPromptDisplay(p, locale);
  const categoryLabel = localizeCategory(p.goal_category, locale);
  const outcomeLabel = localizePromptOutcome(p, locale);
  const qualityLabel = locale === 'ar'
    ? ['', 'أساسي', 'قياسي', 'جيد', 'ممتاز', 'احترافي'][qualityScore] ?? 'جيد'
    : ['', 'Basic', 'Standard', 'Good', 'Excellent', 'Premium'][qualityScore] ?? 'Good';
  const timeLabel = locale === 'ar' && p.time_saved_min ? `يوفر ${p.time_saved_min}+ دقيقة` : timeSavedLabel;

  return (
    <div
      className={`prompt-card animate-fade-up ${viewMode === 'list' ? 'list-card' : ''}`}
      style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}
      onClick={openModal}
    >
      {/* Top row: category + actions */}
      <div className="card-top-row">
        <div className="card-category-badge">
          <span className="card-cat-dot" />
          <span dangerouslySetInnerHTML={{ __html: highlight(categoryLabel) }} />
        </div>
        <div className="card-actions">
          <button
            className={`card-save-btn ${saved ? 'saved' : ''}`}
            onClick={handleSave}
            title={saved ? 'Remove from saved' : 'Save prompt'}
          >
            <Icon name={saved ? 'starFilled' : 'star'} size={13} />
          </button>
          <button
            className="card-copy-btn"
            onClick={copy}
            title={t('card_copy')}
          >
            {copied ? <Icon name="check" size={13} /> : <Icon name="copy" size={13} />}
            {copied ? t('card_copied') : t('card_copy')}
          </button>
        </div>
      </div>

      {/* Title */}
      <h3
        className="card-title"
        dangerouslySetInnerHTML={{ __html: highlight(display.title ?? '') }}
      />

      {/* Outcome — the "what you get" */}
      {outcomeLabel && (
        <div className="card-outcome-badge">
          <Icon name="zap" size={11} />
          <span dangerouslySetInnerHTML={{ __html: highlight(outcomeLabel) }} />
        </div>
      )}

      {/* Meta badges */}
      <div className="card-meta-badges">
        {p.prompt_pack && (
          <span className="card-pack-badge">
            <Icon name="sparkles" size={11} /> {p.prompt_pack}
          </span>
        )}
        {p.output_type && (
          <span className="card-output-badge">
            <Icon name="template" size={11} /> {localizeValue(p.output_type, locale)}
          </span>
        )}
        {timeLabel && (
          <span className="card-time-badge">
            <Icon name="clock" size={11} /> {timeLabel}
          </span>
        )}
        {p.beginner_friendly && (
          <span className="card-beginner-badge">
            <Icon name="sparkles" size={11} /> {locale === 'ar' ? 'مناسب للمبتدئين' : 'Beginner Friendly'}
          </span>
        )}
      </div>

      {/* Prompt Preview */}
      <div className="card-prompt-preview">
        {p.prompt_en?.slice(0, 160)}…
      </div>

      <div className="card-arabic-note" dir={display.direction}>
        <div className="prompt-note-box">
          <span>{display.resultLabel}</span>
          <strong dir="auto">{display.resultValue}</strong>
        </div>
        <div className="prompt-note-box">
          <span>{display.usageLabel}</span>
          <strong dir="auto">{display.usageValue}</strong>
        </div>
      </div>

      {/* Footer */}
      <div className="card-footer">
        <div className="card-meta">
          {p.primary_tool && (
            <span className="card-tool-badge">
              <Icon name="robot" size={11} /> {p.primary_tool}
            </span>
          )}
          {p.job_role && (
            <span className="card-role-badge">
              {p.job_role}
            </span>
          )}
          {p.difficulty_level && (
            <span className="card-difficulty-badge">
              <Icon name="flag" size={11} /> {localizeValue(p.difficulty_level, locale)}
            </span>
          )}
        </div>
        <div className="card-quality-wrap" title={`Quality: ${qualityScore}/5 — ${qualityLabel}`}>
          <div className="card-quality-bar">
            <div
              className="card-quality-fill"
              style={{ width: `${(qualityScore / 5) * 100}%`, background: qualityColor }}
            />
          </div>
          <span className="card-quality-label" style={{ color: qualityColor }}>{qualityLabel}</span>
        </div>
      </div>
      <div className="card-workflow-action">
        <button className="btn btn-ghost btn-xs" onClick={handleAddToWorkflow}>
          <Icon name="workflow" size={12} /> {locale === 'ar' ? 'إضافة إلى مسار عمل' : 'Add to workflow'}
        </button>
      </div>
    </div>
  );
}
