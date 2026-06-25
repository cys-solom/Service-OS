'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useAppStore } from '@/store/app-store';
import { useFavoritesStore } from '@/store/favorites-store';
import { Icon } from '@/lib/Icon';
import { ExportEngine } from '@/lib/export-engine';
import { getPromptDisplay } from '@/lib/prompt-display';
import { localizeCategory, localizePromptOutcome, localizePromptTitle, localizeValue } from '@/lib/localize';
import { addPromptToWorkflow } from '@/lib/workflow-storage';
import type { Prompt } from '@/data/types';

interface PromptModalProps {
  prompt: Prompt;
  onClose: () => void;
  toolIcons: Record<string, string>;
}

type ModalTab = 'prompt' | 'guide' | 'tools';

export function PromptModal({ prompt: p, onClose, toolIcons }: PromptModalProps) {
  const t = useTranslations();
  const locale = useLocale();
  const { showToast, engine } = useAppStore();
  const { isSaved, toggleSave } = useFavoritesStore();
  const [activeTab, setActiveTab] = useState<ModalTab>('prompt');
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const initialVariableValues = useMemo(() => {
    const next: Record<string, string> = {};
    (p.variables ?? []).forEach((v) => {
      next[v] = '';
    });
    return next;
  }, [p.variables]);
  const [variableValues, setVariableValues] = useState<Record<string, string>>(initialVariableValues);
  const saved = isSaved(p.id);

  // Related prompts (same category, different id)
  const related = engine ? engine.getRelated(p.id, 6) : [];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const copyPrompt = async () => {
    const ok = await ExportEngine.copyToClipboard(p.prompt_en);
    if (ok) {
      setCopied(true);
      showToast(t('modal_copy_success'), 'success');
      setTimeout(() => setCopied(false), 2000);
    } else {
      showToast('Copy failed', 'error');
    }
  };

  const sharePrompt = async () => {
    const url = `${window.location.origin}${window.location.pathname}?prompt=${p.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setShared(true);
      showToast('🔗 Link copied!', 'success');
      setTimeout(() => setShared(false), 2000);
    } catch {
      showToast('Share failed', 'error');
    }
  };

  const handleSave = () => {
    toggleSave(p.id);
    showToast(saved ? 'Removed from saved' : '⭐ Saved!', 'success');
  };

  const handleAddToWorkflow = () => {
    const result = addPromptToWorkflow(p);
    showToast(
      result === 'exists' ? 'Already in Prompt Collection workflow' : 'Added to Prompt Collection workflow',
      result === 'exists' ? 'info' : 'success'
    );
  };

  const applyVariables = useCallback((text: string) => {
    let output = text;
    Object.entries(variableValues).forEach(([key, value]) => {
      const safeKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = new RegExp(`\\{\\{\\s*${safeKey}\\s*\\}\\}|\\{\\s*${safeKey}\\s*\\}|\\[\\s*${safeKey}\\s*\\]|<\\s*${safeKey}\\s*>`, 'gi');
      output = output.replace(pattern, value || key);
    });
    return output;
  }, [variableValues]);

  const copyFilledPrompt = async () => {
    const ok = await ExportEngine.copyToClipboard(applyVariables(p.prompt_en ?? ''));
    if (ok) showToast('✅ Filled prompt copied', 'success');
    else showToast('Copy failed', 'error');
  };

  const explainPrompt = async () => {
    const text = `Explain this prompt and how to use it:\n\n${applyVariables(p.prompt_en ?? '')}`;
    const ok = await ExportEngine.copyToClipboard(text);
    if (ok) showToast('✨ Explanation prompt copied', 'success');
    else showToast('Copy failed', 'error');
  };

  const openRelated = useCallback((id: string) => {
    onClose();
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('openPrompt', { detail: id }));
    }, 100);
  }, [onClose]);

  const qualityScore = Math.round(p.quality_score ?? 3);
  const qualityLabel = locale === 'ar'
    ? ['', 'أساسي', 'قياسي', 'جيد', 'ممتاز', 'احترافي'][qualityScore] ?? 'جيد'
    : ['', 'Basic', 'Standard', 'Good', 'Excellent', 'Premium'][qualityScore] ?? 'Good';
  const qualityColor = qualityScore >= 5 ? '#5DD62C' : qualityScore >= 4 ? '#4ade80' : qualityScore >= 3 ? '#fbbf24' : '#94a3b8';
  const timeSavedLabel = locale === 'ar' && p.time_saved_min
    ? `يوفر ${p.time_saved_min}+ دقيقة`
    : p.time_saved_label ?? (p.time_saved_min ? `${p.time_saved_min}+ min saved` : undefined);
  const display = getPromptDisplay(p, locale);
  const categoryLabel = localizeCategory(p.goal_category, locale);
  const outcomeLabel = localizePromptOutcome(p, locale);

  return (
    <div
      id="prompt-modal"
      className="modal-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-panel">

        {/* ── Header ───────────────────────────────────── */}
        <div className="mpm-header">
          <div className="mpm-header-left">
            <div className="mpm-category">
              <span className="mpm-cat-dot" />
              {categoryLabel}
            </div>
            <h2 className="mpm-title" dir="auto">{display.title}</h2>
            {outcomeLabel && (
              <div className="mpm-outcome">
                <Icon name="zap" size={13} />
                <span>{outcomeLabel}</span>
              </div>
            )}
          </div>
          <div className="mpm-header-actions">
            <button
              className={`mpm-save-btn ${saved ? 'saved' : ''}`}
              onClick={handleSave}
              title={saved ? 'Remove from saved' : 'Save'}
            >
              <Icon name={saved ? 'starFilled' : 'star'} size={15} />
            </button>
            <button
              className="mpm-share-btn"
              onClick={sharePrompt}
              title="Share link"
            >
              <Icon name={shared ? 'check' : 'share'} size={15} />
            </button>
            <button
              className="modal-close-btn"
              onClick={onClose}
              aria-label={t('modal_close')}
            >
              <Icon name="close" size={17} />
            </button>
          </div>
        </div>

        {/* ── Quality & Meta strip ─────────────────────── */}
        <div className="mpm-meta-strip">
          <div className="mpm-quality" title={`Quality: ${qualityScore}/5`}>
            <div className="mpm-quality-bar">
              <div
                className="mpm-quality-fill"
                style={{ width: `${(qualityScore / 5) * 100}%`, background: qualityColor }}
              />
            </div>
            <span style={{ color: qualityColor, fontWeight: 700, fontSize: 11 }}>{qualityLabel}</span>
          </div>
          {p.practical_value_score && (
            <span className="mpm-meta-chip">
              <Icon name="sparkles" size={11} /> {locale === 'ar' ? 'القيمة العملية' : 'Practical'} {p.practical_value_score}/5
            </span>
          )}
          {p.popularity_score && (
            <span className="mpm-meta-chip">
              <Icon name="star" size={11} /> {locale === 'ar' ? 'الشعبية' : 'Popularity'} {p.popularity_score}/5
            </span>
          )}
          {p.difficulty_level && (
            <span className="mpm-meta-chip">
              <Icon name="flag" size={11} /> {localizeValue(p.difficulty_level, locale)}
            </span>
          )}
          {timeSavedLabel && (
            <span className="mpm-meta-chip">
              <Icon name="clock" size={11} /> {timeSavedLabel}
            </span>
          )}
          {p.output_type && (
            <span className="mpm-meta-chip">
              <Icon name="template" size={11} /> {localizeValue(p.output_type, locale)}
            </span>
          )}
          {p.prompt_pack && (
            <span className="mpm-meta-chip">
              <Icon name="sparkles" size={11} /> {p.prompt_pack}
            </span>
          )}
          {p.primary_tool && (
            <span className="mpm-meta-chip">
              <Icon name="robot" size={11} /> {p.primary_tool}
            </span>
          )}
          {p.domain && (
            <span className="mpm-meta-chip">{localizeValue(p.domain, locale)}</span>
          )}
          {p.job_role && (
            <span className="mpm-meta-chip">
              <Icon name="user" size={11} /> {localizeValue(p.job_role, locale)}
            </span>
          )}
          {p.beginner_friendly && (
            <span className="mpm-meta-chip">
              <Icon name="sparkles" size={11} /> {locale === 'ar' ? 'مناسب للمبتدئين' : 'Beginner Friendly'}
            </span>
          )}
        </div>

        <div className="mpm-arabic-note" dir={display.direction}>
          <div className="prompt-note-box">
            <span>{display.resultLabel}</span>
            <strong dir="auto">{display.resultValue}</strong>
          </div>
          <div className="prompt-note-box">
            <span>{display.usageLabel}</span>
            <strong dir="auto">{display.usageValue}</strong>
          </div>
        </div>

        {/* ── Tabs ─────────────────────────────────────── */}
        <div className="modal-tabs">
          <button
            className={`modal-tab ${activeTab === 'prompt' ? 'active' : ''}`}
            onClick={() => setActiveTab('prompt')}
          >
            <Icon name="copy" size={13} /> {t('modal_prompt_template')}
          </button>
          <button
            className={`modal-tab ${activeTab === 'guide' ? 'active' : ''}`}
            onClick={() => setActiveTab('guide')}
          >
            <Icon name="globe" size={13} /> {t('modal_arabic')}
          </button>
          <button
            className={`modal-tab ${activeTab === 'tools' ? 'active' : ''}`}
            onClick={() => setActiveTab('tools')}
          >
            <Icon name="robot" size={13} /> {t('modal_tool_stack')}
          </button>
        </div>

        {/* ── Body ─────────────────────────────────────── */}
        <div className="modal-body">

          {/* Tab 1 — Prompt */}
          {activeTab === 'prompt' && (
            <div className="mpm-tab-content">
              <div className="prompt-block">
                <div className="modal-section-title" style={{ marginBottom: 8 }}>
                  <Icon name="copy" size={12} /> {t('modal_prompt_template')}
                </div>
                <pre className="prompt-text">{p.prompt_en}</pre>
                <div className="prompt-block-actions">
                  <button className="btn btn-primary btn-sm" onClick={copyPrompt}>
                    <Icon name={copied ? 'check' : 'copy'} size={13} />
                    {copied ? t('card_copied') : t('modal_copy_prompt')}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={copyFilledPrompt}>
                    <Icon name="sparkles" size={13} /> {locale === 'ar' ? 'نسخ بعد ملء المتغيرات' : 'Copy filled'}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={explainPrompt}>
                    <Icon name="info" size={13} /> {locale === 'ar' ? 'شرح' : 'Explain'}
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => ExportEngine.downloadCSV([p], `${p.id}.csv`)}
                  >
                    <Icon name="download" size={13} /> CSV
                  </button>
                </div>
              </div>

              {/* Variables input */}
              {p.variables && p.variables.length > 0 && (
                <div className="mpm-section">
                  <div className="modal-section-title">
                    <Icon name="tag" size={12} /> {locale === 'ar' ? 'ملء المتغيرات' : 'Fill variables'}
                  </div>
                  <div className="variables-grid">
                    {p.variables.map((v, i) => (
                      <label key={i} className="variable-chip" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span>{v}</span>
                        <input
                          value={variableValues[v] ?? ''}
                          onChange={(e) => setVariableValues((prev) => ({ ...prev, [v]: e.target.value }))}
                          placeholder={locale === 'ar' ? `أدخل ${v}` : `Enter ${v}`}
                          className="input"
                          style={{ minWidth: 140 }}
                        />
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Live preview */}
              <div className="mpm-section">
                <div className="modal-section-title">
                  <Icon name="sparkles" size={12} /> {locale === 'ar' ? 'معاينة مباشرة' : 'Live preview'}
                </div>
                <div className="prompt-block">
                  <pre className="prompt-text">{applyVariables(p.prompt_en ?? '')}</pre>
                </div>
              </div>

              {/* Use Cases */}
              {p.use_cases && p.use_cases.length > 0 && (
                <div className="mpm-section">
                  <div className="modal-section-title">
                    <Icon name="zap" size={12} /> {t('modal_use_cases')}
                  </div>
                  <ul className="use-cases-list">
                    {p.use_cases.map((uc, i) => (
                      <li key={i} className="use-case-item">
                        <span className="use-case-num">{i + 1}</span>
                        <span>{localizeValue(uc, locale)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommended Templates */}
              {p.recommended_templates && p.recommended_templates.length > 0 && (
                <div className="mpm-section">
                  <div className="modal-section-title">
                    <Icon name="template" size={12} /> {locale === 'ar' ? 'قوالب مقترحة' : 'Recommended Templates'}
                  </div>
                  <div className="variables-grid">
                    {p.recommended_templates.map((tpl, i) => (
                      <span key={i} className="variable-chip">{tpl}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggested Next Prompts */}
              {p.suggested_next_prompts && p.suggested_next_prompts.length > 0 && (
                <div className="mpm-section">
                  <div className="modal-section-title">
                    <Icon name="arrowRight" size={12} /> {locale === 'ar' ? 'برومبتات مقترحة للخطوة التالية' : 'Suggested Next Prompts'}
                  </div>
                  <div className="variables-grid">
                    {p.suggested_next_prompts.map((item, i) => (
                      <span key={i} className="variable-chip">{item}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 2 — Arabic Guide */}
          {activeTab === 'guide' && (
            <div className="mpm-tab-content">
              {p.user_goal && (
                <div className="mpm-goal-block">
                  <div className="mpm-goal-label">الهدف من البرومبت</div>
                  <p className="mpm-goal-text" dir="rtl">{p.user_goal}</p>
                </div>
              )}
              <div className="modal-section-title" style={{ marginTop: 16 }}>
                <Icon name="globe" size={12} /> الشرح بالعربية
              </div>
              {p.explanation_ar ? (
                <div className="arabic-explanation" dir="rtl">{p.explanation_ar}</div>
              ) : (
                <div className="mpm-empty-tab">
                  <Icon name="globe" size={28} />
                  <p>لا يوجد شرح عربي لهذا البرومبت حالياً.</p>
                </div>
              )}
            </div>
          )}

          {/* Tab 3 — Tools */}
          {activeTab === 'tools' && (
            <div className="mpm-tab-content">
              <div className="modal-section-title">
                <Icon name="robot" size={12} /> {t('modal_tool_stack')}
              </div>
              <div className="tool-cards-grid">
                {(p.full_tool_stack ?? [p.primary_tool].filter(Boolean)).map((tool, i) => (
                  <div
                    key={i}
                    className={`tool-detail-card ${tool === p.primary_tool ? 'primary-tool' : ''}`}
                  >
                    <div className="tool-detail-icon">{toolIcons[tool!] ?? '🔧'}</div>
                    <div className="tool-detail-name">{tool}</div>
                    <div className="tool-detail-role">
                      {tool === p.primary_tool ? t('tool_primary') : t('tool_secondary')}
                    </div>
                  </div>
                ))}
              </div>
              {p.tool_stack_explanation && (
                <div className="tool-explanation-box">
                  <Icon name="info" size={13} />
                  <div>
                    <strong>{t('tool_explanation')}:</strong>{' '}
                    {p.tool_stack_explanation}
                  </div>
                </div>
              )}

              {p.learning_resources && p.learning_resources.length > 0 && (
                <div className="mpm-section">
                  <div className="modal-section-title">
                    <Icon name="globe" size={12} /> {locale === 'ar' ? 'مصادر تعلم' : 'Learning Resources'}
                  </div>
                  <div className="variables-grid">
                    {p.learning_resources.map((item, i) => (
                      <span key={i} className="variable-chip">{item}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Related Prompts ───────────────────────────── */}
        {related.length > 0 && (
          <div className="mpm-related">
            <div className="mpm-related-title">
              <Icon name="library" size={13} /> {locale === 'ar' ? 'برومبتات ومسارات مرتبطة' : 'Related prompts & workflows'}
            </div>
            <div className="mpm-related-grid">
              {related.map((r) => (
                <button
                  key={r.id}
                  className="mpm-related-card"
                  onClick={() => openRelated(r.id)}
                >
                  <div className="mpm-related-name">{localizePromptTitle(r, locale)}</div>
                  {r.outcome && (
                    <div className="mpm-related-outcome">{localizePromptOutcome(r, locale)}</div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Footer ───────────────────────────────────── */}
        <div className="modal-footer">
          <div className="modal-footer-meta">
            <span className="badge badge-gray">ID: {p.id}</span>
            {p.workflow_type && (
              <span className="badge badge-gray">{localizeValue(p.workflow_type, locale)}</span>
            )}
          </div>
          <div className="modal-footer-actions">
            <button className="btn btn-ghost btn-sm" onClick={handleSave}>
              <Icon name={saved ? 'starFilled' : 'star'} size={13} />
              {saved ? (locale === 'ar' ? 'محفوظ' : 'Saved') : (locale === 'ar' ? 'حفظ' : 'Save')}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={handleAddToWorkflow}>
              <Icon name="workflow" size={13} />
              {locale === 'ar' ? 'إضافة إلى مسار عمل' : 'Add to Workflow'}
            </button>
            <button className="btn btn-primary btn-sm" onClick={copyPrompt}>
              <Icon name={copied ? 'check' : 'copy'} size={13} />
              {copied ? t('card_copied') : t('modal_copy_prompt')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
