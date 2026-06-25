'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/app-store';
import { Icon } from '@/lib/Icon';
import { localizeCategory, localizePromptOutcome, localizePromptTitle } from '@/lib/localize';
import type { Prompt } from '@/data/types';

interface ToolsPageProps {
  toolIcons: Record<string, string>;
}

const TOOL_CATEGORIES: Record<string, { labelKey: string; fallback: string; tools: string[] }> = {
  text:  { labelKey: 'tool_category_text',  fallback: 'Text & Writing', tools: ['ChatGPT', 'Claude', 'Gemini', 'Copilot', 'Grok'] },
  image: { labelKey: 'tool_category_image', fallback: 'Image & Design', tools: ['Midjourney', 'DALL-E', 'Stable Diffusion', 'Adobe Firefly', 'Canva AI'] },
  code:  { labelKey: 'tool_category_code',  fallback: 'Code & Dev', tools: ['GitHub Copilot', 'Cursor', 'Replit AI', 'Tabnine'] },
  video: { labelKey: 'tool_category_video', fallback: 'Video & Audio', tools: ['Runway', 'ElevenLabs', 'HeyGen', 'Synthesia', 'Sora'] },
};

export function ToolsPage({ toolIcons }: ToolsPageProps) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const { engine, setFilter, navigateTo } = useAppStore();
  const toolStats = engine?.getToolStats() ?? {};
  const sorted = Object.entries(toolStats).sort((a, b) => b[1] - a[1]);
  const [selectedTool, setSelectedTool] = useState<string | null>(null);

  const topPrompts: Prompt[] = selectedTool
    ? (engine?.getResults() ?? [])
        .filter((p) => p.primary_tool === selectedTool || (p.full_tool_stack ?? []).includes(selectedTool))
        .sort((a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0))
        .slice(0, 6)
    : [];

  const categorised: Record<string, string[]> = { Other: [] };
  sorted.forEach(([tool]) => {
    let placed = false;
    for (const [key, cat] of Object.entries(TOOL_CATEGORIES)) {
      if (cat.tools.some((item) => tool.toLowerCase().includes(item.toLowerCase()) || item.toLowerCase().includes(tool.toLowerCase()))) {
        if (!categorised[key]) categorised[key] = [];
        categorised[key].push(tool);
        placed = true;
        break;
      }
    }
    if (!placed) categorised.Other.push(tool);
  });

  return (
    <div className="view" id="view-tools">
      <div className="view-header">
        <h1 className="view-title">{t('tools_title')}</h1>
        <p className="view-subtitle">{t('tools_found', { count: sorted.length })}</p>
      </div>

      <div className="tool-advisor-note">
        <strong>{t('tools_note')}</strong>
      </div>

      <div className="tools-layout">
        <div className="tools-grid-wrap">
          {Object.entries(categorised).map(([catKey, tools]) => {
            if (!tools.length) return null;
            const cat = TOOL_CATEGORIES[catKey];
            const catLabel = cat ? t(cat.labelKey as Parameters<typeof t>[0], { defaultValue: cat.fallback }) : t('other_tools');

            return (
              <div key={catKey} className="tools-category">
                <div className="tools-category-label">{catLabel}</div>
                <div className="tool-advisor-grid">
                  {tools.map((tool) => {
                    const count = toolStats[tool] ?? 0;
                    const icon = toolIcons[tool] ?? 'AI';
                    const isActive = selectedTool === tool;
                    return (
                      <div
                        key={tool}
                        className={`tool-main-card ${isActive ? 'tool-main-card--active' : ''}`}
                        onClick={() => setSelectedTool((prev) => (prev === tool ? null : tool))}
                      >
                        <div className="tool-emoji">{icon}</div>
                        <div className="tool-name">{tool}</div>
                        <div className="tool-prompt-count">{t('prompts_count', { count })}</div>
                        {isActive && (
                          <div className="tool-active-indicator">
                            <Icon name="chevronRight" size={11} /> {t('selected')}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {selectedTool && (
          <div className="tool-detail-panel">
            <div className="tdp-header">
              <div className="tdp-icon">{toolIcons[selectedTool] ?? 'AI'}</div>
              <div>
                <div className="tdp-name">{selectedTool}</div>
                <div className="tdp-count">{t('prompts_count', { count: toolStats[selectedTool] })}</div>
              </div>
              <button className="tdp-close" onClick={() => setSelectedTool(null)}>
                <Icon name="close" size={16} />
              </button>
            </div>

            <div className="tdp-section-label">{t('top_prompts')}</div>
            {topPrompts.length > 0 ? (
              <div className="tdp-prompts">
                {topPrompts.map((p) => (
                  <div
                    key={p.id}
                    className="tdp-prompt-item"
                    onClick={() => window.dispatchEvent(new CustomEvent('openPrompt', { detail: p.id }))}
                  >
                    <div className="tdp-prompt-cat">{localizeCategory(p.goal_category, locale)}</div>
                    <div className="tdp-prompt-title">{localizePromptTitle(p, locale)}</div>
                    {p.outcome && (
                      <div className="tdp-prompt-outcome">
                        <Icon name="zap" size={10} /> {localizePromptOutcome(p, locale)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="tdp-empty">{t('no_prompts_for_tool')}</div>
            )}

            <button
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 16 }}
              onClick={() => {
                setFilter('tool', selectedTool);
                navigateTo('library');
                router.push('/prompts');
              }}
            >
              <Icon name="library" size={14} />
              {t('browse_tool_prompts', { count: toolStats[selectedTool] })}
              <Icon name="arrowRight" size={12} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
