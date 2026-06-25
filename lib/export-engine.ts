import type { Prompt } from '@/data/types';

export const ExportEngine = {
  async copyToClipboard(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  },

  toNotionFormat(p: Prompt): string {
    return [
      `# ${p.title_en}`,
      `**Goal:** ${p.user_goal}`,
      `**Outcome:** ${p.outcome}`,
      `**Category:** ${p.goal_category}`,
      `**Domain:** ${p.domain}`,
      `**Quality:** ${p.quality_score}/5`,
      '',
      '## Prompt',
      p.prompt_en,
      '',
      p.explanation_ar ? `## Arabic Explanation\n${p.explanation_ar}` : '',
      '',
      p.use_cases?.length ? `## Use Cases\n${p.use_cases.map((u, i) => `${i + 1}. ${u}`).join('\n')}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  },

  downloadCSV(prompts: Prompt[], filename: string): void {
    const cols = [
      'id', 'goal_category', 'user_goal', 'outcome',
      'title_en', 'title_ar', 'domain', 'subdomain',
      'workflow_type', 'quality_score', 'prompt_en',
      'explanation_ar', 'primary_tool', 'tags',
    ];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = cols.join(',');
    const rows = prompts.map((p) =>
      cols.map((c) => {
        const val = (p as unknown as Record<string, unknown>)[c];
        return esc(Array.isArray(val) ? val.join('; ') : val);
      }).join(',')
    );
    this._download([header, ...rows].join('\n'), filename, 'text/csv;charset=utf-8');
  },

  downloadJSON(prompts: Prompt[], filename: string): void {
    this._download(JSON.stringify(prompts, null, 2), filename, 'application/json');
  },

  downloadMarkdown(prompts: Prompt[], filename: string): void {
    const md = prompts
      .map((p) =>
        [
          `# ${p.title_en}`,
          `> **Goal:** ${p.user_goal}`,
          `> **Outcome:** ${p.outcome}`,
          '',
          '```',
          p.prompt_en,
          '```',
          '',
          '---',
        ].join('\n')
      )
      .join('\n\n');
    this._download(md, filename, 'text/markdown');
  },

  _download(content: string, filename: string, mime: string): void {
    const blob = new Blob(['\uFEFF' + content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },
};
