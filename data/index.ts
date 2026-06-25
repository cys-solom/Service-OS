// @ts-nocheck
// Data index — now backed by Supabase (prompts live in the DB)
// Local batch files moved to: C:\Users\GPU_TECH\Downloads\service-hub-data-backup\data\

export {
  GOAL_CATEGORIES,
  POPULAR_GOALS,
  GOAL_CATEGORY_ICONS,
  GOAL_CATEGORY_COLORS,
  JOB_ROLES,
  DB_STATS,
  TOOL_ICONS,
} from './stub';

export {
  PRIMARY_NAV_ITEMS,
  DIFFICULTY_LEVELS,
  TIME_SAVED_OPTIONS,
  OUTPUT_TYPE_RULES,
  PROMPT_PACKS,
  QUICK_WORKFLOW_LABELS,
} from './taxonomy';

// Tools database
export { TOOL_ICONS_FULL, TOOLS_DB } from './tools-db';

/**
 * getAllPrompts() — now fetches from Supabase at runtime.
 * The 15,000+ prompts live in the `prompts` table.
 * This function is called only from /api/generate-prompt (server-side).
 */
export async function getAllPromptsFromDB(): Promise<any[]> {
  // Lazy import to avoid loading supabase client at module parse time
  const { createAdminClient } = await import('@/lib/supabase');
  const sb = createAdminClient();
  const { data, error } = await sb
    .from('prompts')
    .select('id, title_en, prompt_en, goal_category, primary_tool, full_tool_stack, quality_score, output_type, best_for, tags, beginner_friendly')
    .limit(5000)
    .order('quality_score', { ascending: false });
  if (error) {
    console.error('[getAllPromptsFromDB]', error.message);
    return [];
  }
  return data ?? [];
}

/**
 * @deprecated — Use getAllPromptsFromDB() instead.
 * Kept for backward compatibility — returns empty array to prevent crashes.
 */
export function getAllPrompts(): any[] {
  console.warn('[getAllPrompts] DEPRECATED: use getAllPromptsFromDB() — returns empty array');
  return [];
}
