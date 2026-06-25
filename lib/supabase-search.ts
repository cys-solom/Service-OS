// lib/supabase-search.ts
// Hybrid search engine powered by Supabase PostgreSQL
// Replaces the in-memory SearchEngine for Supabase-backed data

import { supabase, type SearchResult, type SupabasePrompt } from './supabase';

// ── Types ─────────────────────────────────────────────────────────

export interface SearchFilters {
  query?:       string;
  category?:    string;
  tool?:        string;
  difficulty?:  string;
  pack?:        string;
  trending?:    boolean;
  popular?:     boolean;
  beginner?:    boolean;
  limit?:       number;
  offset?:      number;
}

export interface SearchResponse {
  data:    SearchResult[];
  total:   number;
  hasMore: boolean;
}

// ── Cache ─────────────────────────────────────────────────────────

const _cache = new Map<string, { data: SearchResult[]; ts: number }>();
const CACHE_TTL = 30_000; // 30 seconds

function getCacheKey(filters: SearchFilters): string {
  return JSON.stringify(filters);
}

function getFromCache(key: string): SearchResult[] | null {
  const entry = _cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL) { _cache.delete(key); return null; }
  return entry.data;
}

function setCache(key: string, data: SearchResult[]): void {
  if (_cache.size > 200) _cache.clear(); // prevent memory leak
  _cache.set(key, { data, ts: Date.now() });
}

// ── Main search function ──────────────────────────────────────────

export async function searchPrompts(filters: SearchFilters = {}): Promise<SearchResponse> {
  const {
    query     = '',
    category,
    tool,
    difficulty,
    pack,
    trending,
    popular,
    beginner,
    limit     = 48,
    offset    = 0,
  } = filters;

  const cacheKey = getCacheKey(filters);
  const cached   = getFromCache(cacheKey);
  if (cached) return { data: cached, total: cached.length, hasMore: cached.length >= limit };

  let results: SearchResult[] = [];

  try {
    if (query.trim()) {
      // ── Full-text + fuzzy hybrid search via RPC ────────────────
      const { data, error } = await supabase.rpc('search_prompts', {
        query_text:    query.trim(),
        filter_domain: category || null,
        filter_tool:   tool || null,
        filter_diff:   difficulty || null,
        result_limit:  limit + offset,
      });

      if (error) throw error;
      results = ((data as unknown as SearchResult[]) ?? []).slice(offset, offset + limit);
    } else {
      // ── Filter-only query (no text search) ────────────────────
      let req = supabase
        .from('prompts')
        .select(
          'id, title_en, title_ar, goal_category, user_goal, outcome, ' +
          'primary_tool, quality_score, tags, prompt_pack, ' +
          'difficulty_level, trending, most_popular'
        )
        .order('quality_score', { ascending: false })
        .order('most_popular',  { ascending: false })
        .range(offset, offset + limit - 1);

      if (category)   req = req.eq('goal_category',   category);
      if (tool)       req = req.eq('primary_tool',    tool);
      if (difficulty) req = req.eq('difficulty_level', difficulty);
      if (pack)       req = req.eq('prompt_pack',     pack);
      if (trending)   req = req.eq('trending',        true);
      if (popular)    req = req.eq('most_popular',    true);
      if (beginner)   req = req.eq('beginner_friendly', true);

      const { data, error } = await req;
      if (error) throw error;
      results = (data as unknown as SearchResult[]) ?? [];
    }

    setCache(cacheKey, results);
    return { data: results, total: results.length, hasMore: results.length >= limit };

  } catch (err) {
    console.error('[SupabaseSearch] Error:', err);
    return { data: [], total: 0, hasMore: false };
  }
}

// ── Get single prompt ─────────────────────────────────────────────

export async function getPromptById(id: string): Promise<SupabasePrompt | null> {
  const { data, error } = await supabase
    .from('prompts')
    .select('*')
    .eq('id', id)
    .single();

  if (error) { console.error('[SupabaseSearch] getById error:', error); return null; }
  return data as SupabasePrompt;
}

// ── Get prompts by pack ───────────────────────────────────────────

export async function getPromptsByPack(packName: string, limit = 20): Promise<SearchResult[]> {
  const { data, error } = await supabase
    .from('prompts')
    .select('id, title_en, title_ar, goal_category, user_goal, outcome, primary_tool, quality_score, tags, prompt_pack, difficulty_level, trending, most_popular')
    .eq('prompt_pack', packName)
    .order('quality_score', { ascending: false })
    .limit(limit);

  if (error) { console.error('[SupabaseSearch] getByPack error:', error); return []; }
  return (data as SearchResult[]) ?? [];
}

// ── Get trending / popular prompts ───────────────────────────────

export async function getTrendingPrompts(limit = 12): Promise<SearchResult[]> {
  const { data, error } = await supabase
    .from('prompts')
    .select('id, title_en, title_ar, goal_category, user_goal, outcome, primary_tool, quality_score, tags, prompt_pack, difficulty_level, trending, most_popular')
    .eq('trending', true)
    .order('quality_score', { ascending: false })
    .limit(limit);

  if (error) return [];
  return (data as SearchResult[]) ?? [];
}

export async function getPopularPrompts(limit = 12): Promise<SearchResult[]> {
  const { data, error } = await supabase
    .from('prompts')
    .select('id, title_en, title_ar, goal_category, user_goal, outcome, primary_tool, quality_score, tags, prompt_pack, difficulty_level, trending, most_popular')
    .eq('most_popular', true)
    .order('quality_score', { ascending: false })
    .limit(limit);

  if (error) return [];
  return (data as SearchResult[]) ?? [];
}

// ── Get DB stats from Supabase ────────────────────────────────────

export async function getSupabaseStats(): Promise<{
  total: number; categories: number; tools: number;
}> {
  try {
    const { count: total } = await supabase
      .from('prompts')
      .select('*', { count: 'exact', head: true });

    const { data: cats } = await supabase
      .from('prompts')
      .select('goal_category');

    const { data: tools } = await supabase
      .from('prompts')
      .select('primary_tool');

    const uniqueCats  = new Set((cats ?? []).map((r: any) => r.goal_category)).size;
    const uniqueTools = new Set((tools ?? []).map((r: any) => r.primary_tool)).size;

    return { total: total ?? 0, categories: uniqueCats, tools: uniqueTools };
  } catch {
    return { total: 0, categories: 0, tools: 0 };
  }
}

// ── Get autocomplete suggestions ──────────────────────────────────

export async function getSearchSuggestions(query: string, limit = 8): Promise<string[]> {
  if (!query || query.length < 2) return [];

  const { data, error } = await supabase
    .from('prompts')
    .select('title_en, user_goal')
    .or(`title_en.ilike.%${query}%,user_goal.ilike.%${query}%`)
    .order('quality_score', { ascending: false })
    .limit(limit);

  if (error || !data) return [];

  const suggestions = new Set<string>();
  (data as Array<{ title_en: string; user_goal: string }>).forEach(row => {
    if (row.title_en.toLowerCase().includes(query.toLowerCase())) suggestions.add(row.title_en);
    else if (row.user_goal.toLowerCase().includes(query.toLowerCase())) suggestions.add(row.user_goal);
  });

  return [...suggestions].slice(0, limit);
}
