import type { Prompt } from '@/data/types';
import { DIFFICULTY_LEVELS, OUTPUT_TYPE_RULES, PROMPT_PACKS } from '@/data/taxonomy';

const WORD_BOUNDARY = /[\s\W]+/;

function toTokens(text?: string): string[] {
  if (!text) return [];
  return text
    .toLowerCase()
    .split(WORD_BOUNDARY)
    .map((t) => t.trim())
    .filter(Boolean);
}

function pickOutputType(prompt: Prompt): string {
  const blob = [prompt.title_en, prompt.outcome, prompt.prompt_en, prompt.user_goal].join(' ').toLowerCase();
  for (const rule of OUTPUT_TYPE_RULES) {
    if (rule.keywords.some((kw) => blob.includes(kw))) return rule.type;
  }
  return 'Guided Prompt';
}

function pickPromptPack(prompt: Prompt): string | undefined {
  const tokens = new Set([
    ...toTokens(prompt.title_en),
    ...toTokens(prompt.user_goal),
    ...toTokens(prompt.outcome),
    ...toTokens((prompt.tags ?? []).join(' ')),
  ]);
  for (const pack of PROMPT_PACKS) {
    if (pack.keywords.some((kw) => tokens.has(kw.toLowerCase()) || tokens.has(kw.replace('-', '').toLowerCase()))) {
      return pack.name;
    }
  }
  return undefined;
}

function pickDifficulty(prompt: Prompt): 'Beginner' | 'Intermediate' | 'Advanced' {
  const promptLen = (prompt.prompt_en ?? '').length;
  const varCount = prompt.variables?.length ?? 0;
  if (promptLen <= 500 && varCount <= 3) return 'Beginner';
  if (promptLen >= 1200 || varCount >= 8) return 'Advanced';
  return 'Intermediate';
}

function estimateTimeSaved(prompt: Prompt): number {
  const promptLen = (prompt.prompt_en ?? '').length;
  if (promptLen >= 1400) return 60;
  if (promptLen >= 900) return 45;
  if (promptLen >= 450) return 30;
  return 15;
}

function timeSavedLabel(minutes: number): string {
  if (minutes >= 60) return '60+ min saved';
  if (minutes >= 45) return '45+ min saved';
  if (minutes >= 30) return '30+ min saved';
  return '15+ min saved';
}

function clampScore(value: number): number {
  return Math.max(1, Math.min(5, Math.round(value)));
}

function computePracticalValue(prompt: Prompt, timeSaved: number): number {
  const base = prompt.quality_score ?? 3;
  const timeBoost = timeSaved >= 60 ? 1 : timeSaved >= 45 ? 0.8 : timeSaved >= 30 ? 0.5 : 0.2;
  return clampScore(base + timeBoost);
}

function computePopularity(prompt: Prompt): number {
  const base = prompt.quality_score ?? 3;
  const tagBoost = Math.min((prompt.tags?.length ?? 0) / 5, 1);
  return clampScore(base + tagBoost);
}

function deriveIndustry(prompt: Prompt): string {
  return prompt.domain || prompt.business_function || prompt.goal_category || 'General';
}

function deriveUseCase(prompt: Prompt): string {
  return prompt.subdomain || prompt.use_cases?.[0] || prompt.user_goal || prompt.outcome || prompt.goal_category || 'General';
}

function deriveUserType(prompt: Prompt): string | undefined {
  return prompt.job_role || prompt.tags?.find((t) => /manager|owner|student|designer|developer|marketer|founder/i.test(t));
}

function buildTemplates(outputType: string): string[] {
  const map: Record<string, string[]> = {
    Strategy: ['Strategy Outline', '90-Day Plan', 'Execution Checklist'],
    Script: ['Hook Template', 'Scene Breakdown', 'CTA Script'],
    Email: ['Email Sequence', 'Newsletter Template', 'Follow-up Template'],
    'Ad Copy': ['Ad Copy Template', 'Headline Variations', 'CTA Library'],
    Proposal: ['Proposal Template', 'Scope of Work', 'Pricing Table'],
    Checklist: ['Execution Checklist', 'QA Checklist'],
    Template: ['Custom Template', 'Outline Framework'],
    Brief: ['Creative Brief', 'Project Brief'],
    Analysis: ['Audit Report', 'Insights Summary'],
    Summary: ['Summary Notes', 'Study Sheet'],
    Code: ['Code Scaffold', 'API Blueprint'],
    Design: ['Design Brief', 'Moodboard Template'],
  };
  return map[outputType] ?? ['Execution Checklist'];
}

function buildLearningResources(prompt: Prompt): string[] {
  if (prompt.goal_category?.toLowerCase().includes('automation')) {
    return ['Automation Playbook', 'Agent Building Guide'];
  }
  if (prompt.goal_category?.toLowerCase().includes('marketing')) {
    return ['Growth Frameworks', 'Messaging Workshop'];
  }
  if (prompt.goal_category?.toLowerCase().includes('education')) {
    return ['Learning Methods', 'Study System Guide'];
  }
  return ['Prompting Mastery Guide', 'Outcome Planning Checklist'];
}

export function enrichPrompt(prompt: Prompt): Prompt {
  const outputType = pickOutputType(prompt);
  const timeSaved = estimateTimeSaved(prompt);
  const difficulty = pickDifficulty(prompt);
  const beginnerFriendly = difficulty === 'Beginner';
  const practicalValue = computePracticalValue(prompt, timeSaved);
  const popularity = computePopularity(prompt);
  const promptPack = pickPromptPack(prompt);
  const recommendedTools = Array.from(new Set([prompt.primary_tool, ...(prompt.full_tool_stack ?? [])].filter(Boolean))) as string[];

  return {
    ...prompt,
    goal: prompt.goal_category,
    use_case: deriveUseCase(prompt),
    industry: deriveIndustry(prompt),
    output_type: outputType,
    user_type: deriveUserType(prompt),
    prompt_pack: promptPack,
    best_for: prompt.use_cases?.length ? prompt.use_cases : [prompt.user_goal].filter(Boolean),
    difficulty_level: difficulty,
    time_saved_min: timeSaved,
    time_saved_label: timeSavedLabel(timeSaved),
    practical_value_score: practicalValue,
    popularity_score: popularity,
    beginner_friendly: beginnerFriendly,
    trending: (prompt.quality_score ?? 3) >= 4.5 && timeSaved >= 30,
    most_popular: popularity >= 4,
    recommended_templates: buildTemplates(outputType),
    recommended_tools: recommendedTools,
    learning_resources: buildLearningResources(prompt),
    related_workflows: prompt.workflow_type ? [prompt.workflow_type] : [],
    suggested_next_prompts: prompt.use_cases?.slice(0, 2) ?? [],
  };
}

export function enrichPrompts(prompts: Prompt[]): Prompt[] {
  return prompts.map(enrichPrompt);
}

export const DIFFICULTY_ORDER = DIFFICULTY_LEVELS as readonly string[];
