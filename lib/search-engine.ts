import type { Prompt, FilterState } from '@/data/types';

/* ============================================================
   SearchEngine v2 — Optimised for 170k+ prompts
   - Inverted token index (pre-built at construction)
   - O(1) getById via Map
   - In-memory result cache keyed on filter JSON
   - Immutable filter snapshots so React re-renders only on change
   ============================================================ */

type IndexEntry = { id: string; score: number };

const INTENT_SYNONYMS: Array<{ pattern: RegExp; tokens: string[] }> = [
  { pattern: /(marketing|تسويق|growth|brand)/i, tokens: ['marketing', 'brand', 'campaign', 'growth', 'ads'] },
  { pattern: /(sales|مبيعات|closing|pipeline)/i, tokens: ['sales', 'pitch', 'proposal', 'lead', 'outreach'] },
  { pattern: /(content|محتوى|creator|video|reels|tiktok)/i, tokens: ['content', 'video', 'script', 'hook', 'caption'] },
  { pattern: /(design|تصميم|ui|ux|branding)/i, tokens: ['design', 'ui', 'ux', 'brand', 'visual'] },
  { pattern: /(code|coding|developer|برمجة)/i, tokens: ['code', 'developer', 'api', 'debug', 'build'] },
  { pattern: /(email|newsletter|sequence)/i, tokens: ['email', 'sequence', 'subject', 'cta'] },
  { pattern: /(research|analysis|audit|review)/i, tokens: ['research', 'analysis', 'audit', 'review'] },
  { pattern: /(workflow|automation|system)/i, tokens: ['workflow', 'automation', 'process', 'system'] },
  { pattern: /(study|learn|exam|school|تعلم|دراسة)/i, tokens: ['study', 'summary', 'notes', 'flashcards'] },
];

export class SearchEngine {
  readonly db: Prompt[];

  /** O(1) lookup by id */
  private byId: Map<string, Prompt>;

  /**
   * Inverted index:
   *   token → [{ id, score }]
   * score encodes field priority (title=12, goal=9, …)
   */
  private index: Map<string, IndexEntry[]>;

  private filters: FilterState;
  private _results: Prompt[];

  /** Memoize last query result */
  private _cacheKey = '';
  private _cacheResult: Prompt[] = [];

  constructor(db: Prompt[]) {
    this.db = db;
    this.byId = new Map(db.map((p) => [p.id, p]));
    this.filters = {
      query: '',
      goalCategory: 'all',
      jobRole: 'all',
      tool: 'all',
      industry: 'all',
      useCase: 'all',
      outputType: 'all',
      userType: 'all',
      promptPack: 'all',
      workflowType: 'all',
      bestFor: 'all',
      difficulty: 'all',
      timeSaved: 'all',
      beginnerFriendly: 'all',
      trending: 'all',
      mostPopular: 'all',
      qualityScore: 'all',
      sortBy: 'quality',
    };

    // Pre-sort by quality for default view
    this._results = [...db].sort(
      (a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0)
    );

    // Build inverted index
    this.index = new Map();
    this._buildIndex();
  }

  // ─── Index builder ───────────────────────────────────────────────

  private _buildIndex(): void {
    for (const p of this.db) {
      // Field → weight pairs  (higher = more relevant)
      const fields: [string | undefined, number][] = [
        [p.title_en, 12],
        [p.title_ar, 10],
        [p.user_goal, 9],
        [p.outcome, 8],
        [p.goal_category, 6],
        [p.domain, 5],
        [p.industry, 5],
        [p.use_case, 7],
        [p.output_type, 6],
        [p.prompt_pack, 5],
        [p.workflow_type, 5],
        [(p.best_for ?? []).join(' '), 5],
        [(p.tags ?? []).join(' '), 4],
        [p.explanation_ar, 3],
        [p.prompt_en, 1],
      ];

      const seen = new Set<string>();
      for (const [field, weight] of fields) {
        if (!field) continue;
        const tokens = this._tokenize(field);
        for (const tok of tokens) {
          if (seen.has(`${tok}:${weight}`)) continue;
          seen.add(`${tok}:${weight}`);
          if (!this.index.has(tok)) this.index.set(tok, []);
          this.index.get(tok)!.push({ id: p.id, score: weight });
        }
      }
    }
  }

  private _tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2);
  }

  // ─── Public API ──────────────────────────────────────────────────

  search(query: string): void {
    this.filters = { ...this.filters, query };
    this._apply();
  }

  filterByGoalCategory(cat: string): void {
    this.filters = { ...this.filters, goalCategory: cat };
    this._apply();
  }

  filterByJobRole(role: string): void {
    this.filters = { ...this.filters, jobRole: role };
    this._apply();
  }

  filterByTool(tool: string): void {
    this.filters = { ...this.filters, tool };
    this._apply();
  }

  filterByIndustry(industry: string): void {
    this.filters = { ...this.filters, industry };
    this._apply();
  }

  filterByUseCase(useCase: string): void {
    this.filters = { ...this.filters, useCase };
    this._apply();
  }

  filterByOutputType(outputType: string): void {
    this.filters = { ...this.filters, outputType };
    this._apply();
  }

  filterByUserType(userType: string): void {
    this.filters = { ...this.filters, userType };
    this._apply();
  }

  filterByPromptPack(promptPack: string): void {
    this.filters = { ...this.filters, promptPack };
    this._apply();
  }

  filterByWorkflowType(workflowType: string): void {
    this.filters = { ...this.filters, workflowType };
    this._apply();
  }

  filterByBestFor(bestFor: string): void {
    this.filters = { ...this.filters, bestFor };
    this._apply();
  }

  filterByDifficulty(difficulty: string): void {
    this.filters = { ...this.filters, difficulty };
    this._apply();
  }

  filterByTimeSaved(timeSaved: string): void {
    this.filters = { ...this.filters, timeSaved };
    this._apply();
  }

  filterByBeginnerFriendly(beginnerFriendly: string): void {
    this.filters = { ...this.filters, beginnerFriendly };
    this._apply();
  }

  filterByTrending(trending: string): void {
    this.filters = { ...this.filters, trending };
    this._apply();
  }

  filterByMostPopular(mostPopular: string): void {
    this.filters = { ...this.filters, mostPopular };
    this._apply();
  }

  filterByQualityScore(qualityScore: string): void {
    this.filters = { ...this.filters, qualityScore };
    this._apply();
  }

  filterByDomain(domain: string): void {
    this.filters = { ...this.filters, goalCategory: domain };
    this._apply();
  }

  sort(by: string): void {
    this.filters = { ...this.filters, sortBy: by };
    this._apply();
  }

  reset(): void {
    this.filters = {
      query: '',
      goalCategory: 'all',
      jobRole: 'all',
      tool: 'all',
      industry: 'all',
      useCase: 'all',
      outputType: 'all',
      userType: 'all',
      promptPack: 'all',
      workflowType: 'all',
      bestFor: 'all',
      difficulty: 'all',
      timeSaved: 'all',
      beginnerFriendly: 'all',
      trending: 'all',
      mostPopular: 'all',
      qualityScore: 'all',
      sortBy: 'quality',
    };
    this._cacheKey = '';
    this._results = [...this.db].sort(
      (a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0)
    );
  }

  getResults(): Prompt[] { return this._results; }
  getFilters(): FilterState { return { ...this.filters }; }

  /** O(1) lookup */
  getById(id: string): Prompt | undefined {
    return this.byId.get(id);
  }

  /**
   * Merge additional prompts into the engine without full rebuild.
   * Used for progressive loading: init with 600 fast, then merge 2400 more.
   */
  mergePrompts(newPrompts: Prompt[]): void {
    // Filter duplicates
    const fresh = newPrompts.filter((p) => !this.byId.has(p.id));
    if (fresh.length === 0) return;

    // Append to db (readonly workaround via cast)
    (this.db as Prompt[]).push(...fresh);

    // Add to byId map
    for (const p of fresh) {
      this.byId.set(p.id, p);
    }

    // Extend the inverted index incrementally
    for (const p of fresh) {
      const fields: [string | undefined, number][] = [
        [p.title_en, 12], [p.title_ar, 10], [p.user_goal, 9],
        [p.outcome, 8], [p.goal_category, 6], [p.domain, 5],
        [p.industry, 5], [p.use_case, 7], [p.output_type, 6],
        [p.prompt_pack, 5], [p.workflow_type, 5],
        [(p.best_for ?? []).join(' '), 5],
        [(p.tags ?? []).join(' '), 4],
        [p.explanation_ar, 3], [p.prompt_en, 1],
      ];
      const seen = new Set<string>();
      for (const [field, weight] of fields) {
        if (!field) continue;
        for (const tok of this._tokenize(field)) {
          if (seen.has(`${tok}:${weight}`)) continue;
          seen.add(`${tok}:${weight}`);
          if (!this.index.has(tok)) this.index.set(tok, []);
          this.index.get(tok)!.push({ id: p.id, score: weight });
        }
      }
    }

    // Invalidate cache so next getResults() picks up new prompts
    this._cacheKey = '';

    // Re-sort results if no active query
    if (!this.filters.query) {
      this._results = [...this.db].sort(
        (a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0)
      );
    }
  }


  getGoalCategoryStats(): Record<string, number> {
    const stats: Record<string, number> = {};
    for (const p of this.db) {
      if (p.goal_category) stats[p.goal_category] = (stats[p.goal_category] ?? 0) + 1;
    }
    return stats;
  }

  getIndustryStats(): Record<string, number> {
    const stats: Record<string, number> = {};
    for (const p of this.db) {
      const key = p.industry ?? p.domain;
      if (key) stats[key] = (stats[key] ?? 0) + 1;
    }
    return stats;
  }

  getUseCaseStats(): Record<string, number> {
    const stats: Record<string, number> = {};
    for (const p of this.db) {
      const key = p.use_case ?? p.subdomain;
      if (key) stats[key] = (stats[key] ?? 0) + 1;
    }
    return stats;
  }

  getPromptPackStats(): Record<string, number> {
    const stats: Record<string, number> = {};
    for (const p of this.db) {
      if (p.prompt_pack) stats[p.prompt_pack] = (stats[p.prompt_pack] ?? 0) + 1;
    }
    return stats;
  }

  getWorkflowStats(): Record<string, number> {
    const stats: Record<string, number> = {};
    for (const p of this.db) {
      if (p.workflow_type) stats[p.workflow_type] = (stats[p.workflow_type] ?? 0) + 1;
    }
    return stats;
  }

  getOutputTypeStats(): Record<string, number> {
    const stats: Record<string, number> = {};
    for (const p of this.db) {
      if (p.output_type) stats[p.output_type] = (stats[p.output_type] ?? 0) + 1;
    }
    return stats;
  }

  getToolStats(): Record<string, number> {
    const stats: Record<string, number> = {};
    for (const p of this.db) {
      if (p.primary_tool) stats[p.primary_tool] = (stats[p.primary_tool] ?? 0) + 1;
    }
    return stats;
  }

  getRelated(id: string, limit = 4): Prompt[] {
    const target = this.getById(id);
    if (!target) return [];
    const targetTags = new Set([target.goal_category, target.use_case, ...(target.tags ?? [])].filter(Boolean));
    return this.db
      .filter((p) => p.id !== id)
      .map((p) => {
        const overlap = [p.goal_category, p.use_case, ...(p.tags ?? [])].filter((t) => t && targetTags.has(t));
        const score = overlap.length + (p.quality_score ?? 0) / 5;
        return { prompt: p, score };
      })
      .sort((a, b) => b.score - a.score)
      .map((r) => r.prompt)
      .slice(0, limit);
  }

  getFeatured(limit = 6, category?: string): Prompt[] {
    const pool = category
      ? this.db.filter((p) => p.goal_category === category)
      : this.db;
    return [...pool]
      .sort((a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0))
      .slice(0, limit);
  }

  getMostUseful(limit = 6): Prompt[] {
    return [...this.db]
      .sort((a, b) => (b.practical_value_score ?? 0) - (a.practical_value_score ?? 0))
      .slice(0, limit);
  }

  getHighestRated(limit = 6): Prompt[] {
    return [...this.db]
      .sort((a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0))
      .slice(0, limit);
  }

  getMostTimeSaving(limit = 6): Prompt[] {
    return [...this.db]
      .sort((a, b) => (b.time_saved_min ?? 0) - (a.time_saved_min ?? 0))
      .slice(0, limit);
  }

  getBeginnerFriendly(limit = 6): Prompt[] {
    return this.db
      .filter((p) => p.beginner_friendly)
      .sort((a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0))
      .slice(0, limit);
  }

  getTrending(limit = 6): Prompt[] {
    return this.db
      .filter((p) => p.trending)
      .sort((a, b) => (b.popularity_score ?? 0) - (a.popularity_score ?? 0))
      .slice(0, limit);
  }

  /**
   * Fast autocomplete suggestions:
   * Returns up to `limit` prompt titles whose tokens start with `prefix`
   */
  getSuggestions(prefix: string, limit = 8): Prompt[] {
    if (!prefix || prefix.length < 2) return [];
    const q = prefix.toLowerCase().trim();
    const seen = new Set<string>();
    const results: Prompt[] = [];

    for (const [tok, entries] of this.index) {
      if (tok.startsWith(q)) {
        for (const { id } of entries) {
          if (seen.has(id)) continue;
          seen.add(id);
          const p = this.byId.get(id);
          if (p) {
            results.push(p);
            if (results.length >= limit * 3) break;
          }
        }
      }
      if (results.length >= limit * 3) break;
    }

    return results
      .sort((a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0))
      .slice(0, limit);
  }

  // ─── Internal: apply filters ─────────────────────────────────────

  private _apply(): void {
    const cacheKey = JSON.stringify(this.filters);
    if (cacheKey === this._cacheKey) return; // nothing changed
    this._cacheKey = cacheKey;

    const {
      query,
      goalCategory,
      jobRole,
      tool,
      industry,
      useCase,
      outputType,
      userType,
      promptPack,
      workflowType,
      bestFor,
      difficulty,
      timeSaved,
      beginnerFriendly,
      trending,
      mostPopular,
      qualityScore,
      sortBy,
    } = this.filters;

    // ── 1. Full-text search via inverted index ───────────────────
    let pool: Prompt[];

    if (query && query.trim().length >= 1) {
      const tokens = this._expandIntentTokens(query);
      if (tokens.length === 0) {
        pool = [...this.db];
      } else {
        // Accumulate scores from index hits
        const scoreMap = new Map<string, number>();
        for (const tok of tokens) {
          const variants = new Set([tok]);
          if (tok.length >= 5) variants.add(tok.slice(0, -1));
          if (tok.length >= 6) variants.add(tok.slice(0, -2));
          for (const [indexTok, entries] of this.index) {
            const match = Array.from(variants).some((variant) =>
              indexTok.startsWith(variant) || indexTok.includes(variant)
            );
            if (!match) continue;
            const bonus = indexTok === tok ? 1 : 0.6; // exact match bonus
            for (const { id, score } of entries) {
              scoreMap.set(id, (scoreMap.get(id) ?? 0) + score * bonus);
            }
          }
        }

        // Build sorted result set with smart boosts
        const sorted = [...scoreMap.entries()]
          .filter(([, s]) => s > 0)
          .map(([id, score]) => {
            const prompt = this.byId.get(id);
            if (!prompt) return null;
            const qualityBoost = (prompt.quality_score ?? 0) / 5;
            const practicalBoost = (prompt.practical_value_score ?? 0) / 5;
            const popularityBoost = Math.min(prompt.popularity_score ?? 0, 100) / 100;
            const timeBoost = Math.min(prompt.time_saved_min ?? 0, 60) / 60;
            const boost = qualityBoost * 0.6 + practicalBoost * 0.35 + popularityBoost * 0.25 + timeBoost * 0.15;
            return { prompt, score: score + boost };
          })
          .filter((entry): entry is { prompt: Prompt; score: number } => Boolean(entry))
          .sort((a, b) => b.score - a.score);

        pool = sorted.map((entry) => entry.prompt);
      }
    } else {
      pool = [...this.db];
    }

    // ── 2. Category filter ───────────────────────────────────────
    if (goalCategory && goalCategory !== 'all') {
      pool = pool.filter((p) => p.goal_category === goalCategory);
    }

    // ── 2b. Industry filter ─────────────────────────────────────
    if (industry && industry !== 'all') {
      pool = pool.filter((p) => (p.industry ?? p.domain) === industry);
    }

    // ── 2c. Use case filter ─────────────────────────────────────
    if (useCase && useCase !== 'all') {
      pool = pool.filter((p) => (p.use_case ?? p.subdomain) === useCase);
    }

    // ── 3. Role filter ───────────────────────────────────────────
    if (jobRole && jobRole !== 'all') {
      pool = pool.filter(
        (p) =>
          (p as unknown as Record<string, unknown>).job_role === jobRole ||
          (p.tags ?? []).includes(jobRole)
      );
    }

    // ── 4. Tool filter ───────────────────────────────────────────
    if (tool && tool !== 'all') {
      pool = pool.filter(
        (p) =>
          p.primary_tool === tool || (p.full_tool_stack ?? []).includes(tool)
      );
    }

    // ── 5. Output type filter ───────────────────────────────────
    if (outputType && outputType !== 'all') {
      pool = pool.filter((p) => p.output_type === outputType);
    }

    // ── 6. User type filter ─────────────────────────────────────
    if (userType && userType !== 'all') {
      pool = pool.filter((p) => p.user_type === userType || (p.tags ?? []).includes(userType));
    }

    // ── 7. Prompt pack filter ───────────────────────────────────
    if (promptPack && promptPack !== 'all') {
      pool = pool.filter((p) => p.prompt_pack === promptPack);
    }

    // ── 8. Workflow filter ─────────────────────────────────────
    if (workflowType && workflowType !== 'all') {
      pool = pool.filter((p) => p.workflow_type === workflowType);
    }

    // ── 8b. Best for filter ───────────────────────────────────
    if (bestFor && bestFor !== 'all') {
      pool = pool.filter((p) => (p.best_for ?? []).includes(bestFor));
    }

    // ── 9. Difficulty filter ────────────────────────────────────
    if (difficulty && difficulty !== 'all') {
      pool = pool.filter((p) => p.difficulty_level === difficulty);
    }

    // ── 10. Time saved filter ───────────────────────────────────
    if (timeSaved && timeSaved !== 'all') {
      const min = Number(timeSaved);
      if (!Number.isNaN(min)) {
        pool = pool.filter((p) => (p.time_saved_min ?? 0) >= min);
      }
    }

    // ── 11. Beginner friendly filter ────────────────────────────
    if (beginnerFriendly && beginnerFriendly !== 'all') {
      const flag = beginnerFriendly === 'yes';
      pool = pool.filter((p) => Boolean(p.beginner_friendly) === flag);
    }

    // ── 12. Trending filter ─────────────────────────────────────
    if (trending && trending !== 'all') {
      const flag = trending === 'yes';
      pool = pool.filter((p) => Boolean(p.trending) === flag);
    }

    // ── 13. Popular filter ──────────────────────────────────────
    if (mostPopular && mostPopular !== 'all') {
      const flag = mostPopular === 'yes';
      pool = pool.filter((p) => Boolean(p.most_popular) === flag);
    }

    // ── 14. Quality score filter ──────────────────────────────
    if (qualityScore && qualityScore !== 'all') {
      const min = Number(qualityScore);
      if (!Number.isNaN(min)) {
        pool = pool.filter((p) => (p.quality_score ?? 0) >= min);
      }
    }

  // ── 15. Sort (only when no query — query already sorted by relevance) ─
    if (!query || !query.trim()) {
      if (sortBy === 'quality') {
        pool.sort((a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0));
      } else if (sortBy === 'alpha') {
        pool.sort((a, b) => (a.title_en ?? '').localeCompare(b.title_en ?? ''));
      } else if (sortBy === 'domain') {
        pool.sort((a, b) => (a.domain ?? '').localeCompare(b.domain ?? ''));
      } else if (sortBy === 'time') {
        pool.sort((a, b) => (b.time_saved_min ?? 0) - (a.time_saved_min ?? 0));
      } else if (sortBy === 'practical') {
        pool.sort((a, b) => (b.practical_value_score ?? 0) - (a.practical_value_score ?? 0));
      } else if (sortBy === 'popular') {
        pool.sort((a, b) => (b.popularity_score ?? 0) - (a.popularity_score ?? 0));
      }
    }

    this._results = pool;
    this._cacheResult = pool;
  }

  private _expandIntentTokens(query: string): string[] {
    const base = this._tokenize(query);
    const expanded = new Set(base);
    const blob = query.toLowerCase();

    if (/(viral|tiktok|reels|shorts)/.test(blob)) {
      ['video', 'script', 'hook', 'short-form'].forEach((t) => expanded.add(t));
    }
    if (/(ad|ads|campaign|convert)/.test(blob)) {
      ['ad', 'copy', 'headline', 'cta', 'conversion'].forEach((t) => expanded.add(t));
    }
    if (/(study|learn|exam|school)/.test(blob)) {
      ['study', 'summary', 'notes', 'flashcards'].forEach((t) => expanded.add(t));
    }
    if (/(proposal|pitch|client)/.test(blob)) {
      ['proposal', 'pitch', 'scope'].forEach((t) => expanded.add(t));
    }
    if (/(workflow|automation|system)/.test(blob)) {
      ['workflow', 'automation', 'process', 'system'].forEach((t) => expanded.add(t));
    }
    for (const rule of INTENT_SYNONYMS) {
      if (rule.pattern.test(blob)) {
        rule.tokens.forEach((t) => expanded.add(t));
      }
    }
    return Array.from(expanded);
  }
}
