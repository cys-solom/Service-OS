// lib/supabase.ts
// Supabase client for SERVICE HUB
// Used across all pages and API routes

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL  = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// ── Public browser client (uses anon key, respects RLS) ───────────
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: { persistSession: false },
});

// ── Server/admin client (uses service_role, bypasses RLS) ─────────
export function createAdminClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    console.warn('[Supabase] No service_role key — using anon key as fallback');
    return createClient(SUPABASE_URL, SUPABASE_ANON);
  }
  return createClient(SUPABASE_URL, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// ── Types ─────────────────────────────────────────────────────────

export type SupabasePrompt = {
  id:                     string;
  title_en:               string;
  title_ar:               string;
  domain:                 string;
  subdomain:              string;
  goal_category:          string;
  user_goal:              string;
  outcome:                string;
  prompt_en:              string;
  explanation_ar:         string;
  variables:              string[];
  primary_tool:           string;
  secondary_tools:        string[];
  full_tool_stack:        string[];
  tool_stack_explanation: string;
  use_cases:              string[];
  tags:                   string[];
  job_role:               string;
  use_case:               string;
  output_type:            string;
  user_type:              string;
  prompt_pack:            string;
  best_for:               string[];
  difficulty_level:       string;
  time_saved_min:         number;
  time_saved_label:       string;
  quality_score:          number;
  practical_value_score:  number;
  beginner_friendly:      boolean;
  trending:               boolean;
  most_popular:           boolean;
  related_prompts:        string[];
  source:                 string;
  created_at:             string;
};

export type SearchResult = Pick<
  SupabasePrompt,
  | 'id' | 'title_en' | 'title_ar' | 'goal_category'
  | 'user_goal' | 'outcome' | 'primary_tool'
  | 'quality_score' | 'tags' | 'prompt_pack'
  | 'difficulty_level' | 'trending' | 'most_popular'
> & { rank?: number };
