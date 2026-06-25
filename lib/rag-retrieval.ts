/**
 * RAG Retrieval — Hybrid search for prompt generation
 * Works 100% offline — no external API required.
 *
 * Strategy:
 *   1. Parse intent (NLP bilingual AR/EN) → query + category + tool
 *   2. Multi-pass search on the inverted index
 *   3. Score = keyword_match (0.7) + quality_score (0.2) + metadata_match (0.1)
 *   4. Return top N de-duplicated, diverse results
 */

import { parseIntent } from '@/lib/ai-intent';
import type { SearchEngine } from '@/lib/search-engine';
import type { Prompt } from '@/data/types';

// ── Types ─────────────────────────────────────────────────────────

export interface RetrievalQuery {
  rawText: string;           // user's raw request
  category?: string;         // hint: 'Marketing' | 'Content' | 'Coding' | etc.
  platform?: string;         // hint: 'ChatGPT' | 'Midjourney' | etc.
  tool?: string;
  difficulty?: string;
  language?: 'ar' | 'en' | 'both';
}

export interface RetrievedPrompt {
  prompt: Prompt;
  score: number;             // 0..1 composite relevance
  matchReason: string;       // human-readable why it matched
}

export interface RetrievalResult {
  items: RetrievedPrompt[];
  detectedCategory?: string;
  detectedTool?: string;
  intentQuery: string;       // translated/expanded query used internally
}

// ── Core retrieval function ───────────────────────────────────────

export function retrieveSimilarPrompts(
  engine: SearchEngine,
  query: RetrievalQuery,
  n = 8
): RetrievalResult {
  const intent = parseIntent(query.rawText);

  const resolvedCategory = query.category ?? intent.category;
  const resolvedTool     = query.tool     ?? intent.tool;
  const intentQuery      = intent.query   || query.rawText;

  // ── Multi-pass scoring map ─────────────────────────────────────
  const scored = new Map<string, { prompt: Prompt; score: number; reasons: string[] }>();

  const add = (prompts: Prompt[], baseScore: number, reason: string) => {
    prompts.forEach((p, idx) => {
      const decay = 1 - (idx / (prompts.length + 1)) * 0.3; // rank decay
      const qualityBonus = ((p.quality_score ?? 3) / 5) * 0.2;
      const metaBonus = computeMetaBonus(p, resolvedCategory, resolvedTool, query.platform);
      const total = Math.min(1, baseScore * decay + qualityBonus + metaBonus);

      const existing = scored.get(p.id);
      if (!existing || existing.score < total) {
        const reasons = existing?.reasons ?? [];
        if (!reasons.includes(reason)) reasons.push(reason);
        scored.set(p.id, { prompt: p, score: total, reasons });
      }
    });
  };

  // Pass 1: Intent-translated query (highest quality)
  if (intentQuery && intentQuery.length >= 2) {
    add(engine.getSuggestions(intentQuery, 60), 0.7, 'semantic match');
  }

  // Pass 2: Raw user text
  add(engine.getSuggestions(query.rawText, 40), 0.5, 'keyword match');

  // Pass 3: Individual meaningful words from raw text
  const words = query.rawText
    .split(/\s+/)
    .map(w => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''))
    .filter(w => w.length > 2);
  for (const word of words) {
    add(engine.getSuggestions(word, 20), 0.3, `word: "${word}"`);
  }

  // Pass 4: Category-scoped featured prompts (guarantees category coverage)
  if (resolvedCategory) {
    add(engine.getFeatured(30, resolvedCategory), 0.2, 'category match');
  }

  // Pass 5: Tool-specific prompts
  if (resolvedTool) {
    const toolPrompts = engine.db
      .filter(p => p.primary_tool === resolvedTool || (p.full_tool_stack ?? []).includes(resolvedTool!))
      .sort((a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0))
      .slice(0, 20);
    add(toolPrompts, 0.25, `tool: ${resolvedTool}`);
  }

  // ── Sort, diversify, cap ───────────────────────────────────────
  let sorted = [...scored.values()]
    .sort((a, b) => b.score - a.score);

  // Ensure category diversity: max 3 per goal_category
  const catCount = new Map<string, number>();
  const diverse: typeof sorted = [];
  for (const item of sorted) {
    const cat = item.prompt.goal_category ?? 'other';
    const cnt = catCount.get(cat) ?? 0;
    if (cnt < 3) {
      diverse.push(item);
      catCount.set(cat, cnt + 1);
    }
    if (diverse.length >= n) break;
  }

  // Fallback: if diversity cut us too short, just top-N
  const final = diverse.length >= Math.min(n, 3) ? diverse : sorted.slice(0, n);

  return {
    items: final.map(v => ({
      prompt: v.prompt,
      score: Math.round(v.score * 100) / 100,
      matchReason: v.reasons.join(' · '),
    })),
    detectedCategory: resolvedCategory,
    detectedTool: resolvedTool,
    intentQuery,
  };
}

// ── Metadata bonus ────────────────────────────────────────────────

function computeMetaBonus(
  p: Prompt,
  category?: string,
  tool?: string,
  platform?: string
): number {
  let bonus = 0;

  if (category && p.goal_category) {
    // Fuzzy category match (case-insensitive, partial)
    if (p.goal_category.toLowerCase().includes(category.toLowerCase()) ||
        category.toLowerCase().includes(p.goal_category.toLowerCase())) {
      bonus += 0.08;
    }
  }

  if (tool) {
    if (p.primary_tool === tool) bonus += 0.06;
    else if ((p.full_tool_stack ?? []).includes(tool)) bonus += 0.03;
  }

  if (platform) {
    if (p.primary_tool?.toLowerCase().includes(platform.toLowerCase())) bonus += 0.04;
  }

  // Quality bonus (top quality prompts get slight edge)
  if ((p.quality_score ?? 0) >= 5) bonus += 0.03;
  if (p.beginner_friendly) bonus += 0.01;

  return Math.min(bonus, 0.1); // cap at 0.1
}

// ── Quality score evaluator (offline) ────────────────────────────

export interface QualityCheckResult {
  score: number;        // 1-10
  passed: string[];     // checks that passed
  failed: string[];     // checks that failed
  suggestions: string[];
}

export function evaluatePromptQuality(
  promptText: string,
  category?: string,
  isImageOrVideo?: boolean
): QualityCheckResult {
  const text = promptText.toLowerCase();
  const passed: string[] = [];
  const failed: string[] = [];
  const suggestions: string[] = [];

  const check = (label: string, condition: boolean, suggestion?: string) => {
    if (condition) passed.push(label);
    else {
      failed.push(label);
      if (suggestion) suggestions.push(suggestion);
    }
  };

  // Clarity — minimum length
  check('Clarity', promptText.length > 80,
    'Add more detail to your prompt for better results.');

  // Role defined
  check('Role', /you are|act as|أنت|role:/i.test(text),
    'Add a role: e.g. "You are a senior marketing strategist..."');

  // Specific goal
  check('Specific Goal', /\b(create|write|generate|analyze|build|design|develop|develop|help|produce|اكتب|أنشئ|صمم|طور|حلل)\b/i.test(text),
    'State a clear action verb: create, write, generate, analyze...');

  // Context provided
  check('Context', promptText.length > 150 || /context:|background:|for a |for the |I am |لـ |في سياق/i.test(text),
    'Add context: who is this for? what is the situation?');

  // Constraints / limits
  check('Constraints', /avoid|don\'t|limit|max|minimum|constraint|تجنب|حد أقصى|بدون/i.test(text),
    'Add constraints: tone, length, things to avoid.');

  // Output format
  check('Output Format', /format:|output:|return:|respond with|respond as|الصيغة|أعد|النتيجة/i.test(text),
    'Specify output format: JSON, bullet list, paragraph, table...');

  // Platform-appropriate
  const isMidjourney = category === 'Image Generation' || /midjourney|stable diffusion|dall-e|image/i.test(text);
  if (isMidjourney || isImageOrVideo) {
    check('Negative Prompt', /--no |negative:|negative prompt/i.test(text),
      'Add --no [unwanted elements] for image/video prompts.');
    check('Style Tags', /--style|photorealistic|cinematic|4k|8k|mood:|lighting:/i.test(text),
      'Add style tags: cinematic, 4K, golden hour, etc.');
  } else {
    passed.push('Negative Prompt N/A');
    passed.push('Style Tags N/A');
  }

  // Copy-ready (no placeholders left unfilled)
  const hasPlaceholders = /\[.*?\]|\{.*?\}|<.*?>/g.test(promptText);
  check('Copy-Ready', !hasPlaceholders,
    'Fill in all placeholder brackets [like this] before using.');

  // Marketing check
  if (category === 'Marketing' || /marketing|ad |advertisement|campaign/i.test(text)) {
    check('CTA Present', /call to action|cta|click|buy|sign up|subscribe|register|اشترك|سجل|اضغط/i.test(text),
      'Add a clear Call-to-Action for marketing prompts.');
  } else {
    passed.push('CTA N/A');
  }

  const total = passed.length + failed.length;
  const rawScore = (passed.length / total) * 10;
  const score = Math.max(1, Math.min(10, Math.round(rawScore)));

  return { score, passed, failed, suggestions };
}

// ── Template-RAG builder (offline fallback, no LLM) ──────────────

export interface GenerationInput {
  mode: 'ask_ai' | 'form';
  rawRequest?: string;
  formData?: {
    category: string;
    platform?: string;
    style?: string;
    language?: string;
    userIdea?: string;
    advanced?: Record<string, string>;
  };
  retrievedPrompts: Prompt[];
}

export interface GeneratedResult {
  title: string;
  generated_prompt: string;
  negative_prompt?: string;
  best_for: string[];
  style_tags: string[];
  why_this_works: string;
  copy_ready_version: string;
  quality_score: number;
  quality_details: QualityCheckResult;
  source: 'llm' | 'template_rag';
}

/**
 * Template-RAG: builds a structured prompt offline using retrieved examples.
 * Used as fallback when no LLM API key is available.
 */
export function generateFromTemplates(input: GenerationInput): GeneratedResult {
  const { retrievedPrompts, formData, rawRequest } = input;
  const top = retrievedPrompts.slice(0, 3);
  const isAr = rawRequest ? /[\u0600-\u06FF]/.test(rawRequest) : false;

  // ── Infer context from form or request ───────────────────────
  const category = formData?.category ?? inferCategory(rawRequest ?? '');
  const platform = formData?.platform ?? inferPlatform(rawRequest ?? '', top);
  const style    = formData?.style    ?? top[0]?.output_type ?? 'detailed';
  const lang     = formData?.language ?? (isAr ? 'Arabic' : 'English');
  const idea     = formData?.userIdea ?? rawRequest ?? '';
  const advanced = formData?.advanced ?? {};

  // ── Build title ───────────────────────────────────────────────
  const title = isAr
    ? `برومبت ${category}: ${idea.slice(0, 40).trim()}…`
    : `${category} Prompt: ${idea.slice(0, 50).trim()}…`;

  // ── Learn style from retrieved examples ───────────────────────
  const learnedStructure = top.length > 0
    ? `Structure inspired by top-rated library examples:\n` +
      top.map(p => `- "${p.title_en}" (quality: ${p.quality_score}/5)`).join('\n')
    : '';

  // ── Build the actual prompt ───────────────────────────────────
  const sections: string[] = [];

  // Role
  const role = inferRole(category, platform);
  sections.push(`You are ${role}.`);

  // Context
  if (idea) {
    sections.push(`\nContext:\n${idea}`);
  }
  if (advanced.target_audience || advanced.product_or_service) {
    sections.push(`Target: ${advanced.target_audience || advanced.product_or_service}`);
  }

  // Task — category-specific
  sections.push(`\nTask:\n${buildTask(category, idea, advanced, lang)}`);

  // Output format
  sections.push(`\nOutput Format:\n${buildOutputFormat(category, style, lang)}`);

  // Constraints
  const constraints = buildConstraints(category, style, platform, advanced);
  if (constraints) sections.push(`\nConstraints:\n${constraints}`);

  const generated_prompt = sections.join('\n');

  // ── Negative prompt for image/video ──────────────────────────
  let negative_prompt: string | undefined;
  const cat = category.toLowerCase();
  if (cat.includes('image') || cat.includes('video') || cat.includes('visual')) {
    negative_prompt = buildNegativePrompt(advanced, top);
  }

  // ── Best for & style tags ─────────────────────────────────────
  const best_for = inferBestFor(category, top);
  const style_tags = inferStyleTags(style, top, advanced);

  // ── Why this works ────────────────────────────────────────────
  const why_this_works = `This prompt uses the RCTOF framework (Role, Context, Task, Output, Filters) ` +
    `optimised for ${category}${platform ? ` on ${platform}` : ''}. ` +
    (top.length > 0 ? `It's calibrated based on ${top.length} top-rated library examples. ` : '') +
    `The structured format helps AI produce consistent, actionable results.`;

  // ── Copy-ready version ────────────────────────────────────────
  const copy_ready_version = generated_prompt
    .replace(/\[.*?\]/g, '') // strip template placeholders if any
    .trim();

  // ── Quality score ─────────────────────────────────────────────
  const isVisual = cat.includes('image') || cat.includes('video');
  const qualityDetails = evaluatePromptQuality(generated_prompt, category, isVisual);

  return {
    title,
    generated_prompt,
    negative_prompt,
    best_for,
    style_tags,
    why_this_works,
    copy_ready_version,
    quality_score: qualityDetails.score,
    quality_details: qualityDetails,
    source: 'template_rag',
  };
}

// ── Helpers ───────────────────────────────────────────────────────

function inferCategory(text: string): string {
  const t = text.toLowerCase();
  if (/image|photo|midjourney|dall|صورة|تصميم/.test(t))   return 'Image Generation';
  if (/video|reel|tiktok|film|سينما|مقطع/.test(t))        return 'Video Scripting';
  if (/marketing|ad|campaign|تسويق|إعلان/.test(t))        return 'Marketing';
  if (/code|coding|developer|برمجة|كود/.test(t))          return 'Coding';
  if (/content|blog|article|محتوى/.test(t))               return 'Content Writing';
  if (/sales|pitch|مبيعات/.test(t))                       return 'Sales';
  if (/email|newsletter|إيميل/.test(t))                   return 'Email';
  if (/research|analysis|تحليل/.test(t))                  return 'Research & Analysis';
  return 'General';
}

function inferPlatform(text: string, top: Prompt[]): string {
  const t = text.toLowerCase();
  if (/midjourney|mj/.test(t))         return 'Midjourney';
  if (/stable diffusion|sd/.test(t))   return 'Stable Diffusion';
  if (/chatgpt|gpt|openai/.test(t))    return 'ChatGPT';
  if (/claude|anthropic/.test(t))      return 'Claude';
  if (/gemini/.test(t))                return 'Gemini';
  // learn from top retrieved
  return top[0]?.primary_tool ?? 'ChatGPT';
}

function inferRole(category: string, platform?: string): string {
  const cat = category.toLowerCase();
  if (cat.includes('image'))   return `an expert ${platform ?? 'Midjourney'} prompt engineer specialising in visual composition`;
  if (cat.includes('video'))   return `a professional video director and scriptwriter`;
  if (cat.includes('market'))  return `a senior digital marketing strategist with 10+ years of growth experience`;
  if (cat.includes('cod'))     return `a senior software engineer and technical architect`;
  if (cat.includes('content')) return `an expert content strategist and copywriter`;
  if (cat.includes('sales'))   return `a high-performance sales strategist and closer`;
  if (cat.includes('email'))   return `an email marketing expert with deep knowledge of deliverability and conversion`;
  if (cat.includes('research'))return `a rigorous analyst and research specialist`;
  return `an expert AI prompt engineer`;
}

function buildTask(category: string, idea: string, advanced: Record<string, string>, lang: string): string {
  const cat = category.toLowerCase();
  const out = lang === 'Arabic' ? 'باللغة العربية' : 'in English';

  if (cat.includes('image')) {
    const subject = advanced.subject ?? idea;
    const mood    = advanced.mood ?? 'professional';
    const light   = advanced.lighting ?? 'natural lighting';
    const angle   = advanced.camera_angle ?? 'eye-level shot';
    const bg      = advanced.background ?? 'clean background';
    const colors  = advanced.colors ?? 'vibrant, balanced colors';
    const ar      = advanced.aspect_ratio ?? '16:9';
    return `Create a detailed image generation prompt for:\n` +
      `Subject: ${subject}\nMood: ${mood}\nLighting: ${light}\n` +
      `Camera angle: ${angle}\nBackground: ${bg}\nColors: ${colors}\nAspect ratio: ${ar}`;
  }

  if (cat.includes('video')) {
    const scene   = advanced.scene ?? idea;
    const dur     = advanced.duration ?? '30-60 seconds';
    const cam     = advanced.camera_movement ?? 'smooth panning';
    const vis     = advanced.visual_style ?? 'cinematic';
    return `Write a video prompt for:\nScene: ${scene}\nDuration: ${dur}\n` +
      `Camera movement: ${cam}\nVisual style: ${vis}`;
  }

  if (cat.includes('market')) {
    const prod    = advanced.product_or_service ?? idea;
    const aud     = advanced.target_audience ?? 'young professionals';
    const pain    = advanced.pain_point ?? 'wasting time on manual tasks';
    const benefit = advanced.main_benefit ?? 'saves hours weekly';
    const offer   = advanced.offer ?? 'free trial';
    const cta     = advanced.cta ?? 'Sign up now';
    return `Create a marketing campaign for:\nProduct/Service: ${prod}\nAudience: ${aud}\n` +
      `Pain point: ${pain}\nMain benefit: ${benefit}\nOffer: ${offer}\nCTA: ${cta}`;
  }

  if (cat.includes('cod')) {
    const lang2   = advanced.programming_language ?? 'TypeScript';
    const fw      = advanced.framework ?? '';
    const task2   = advanced.task ?? idea;
    const req     = advanced.requirements ?? 'Clean code, tested';
    const exp     = advanced.expected_output ?? 'Working, documented code';
    return `Write code for:\nLanguage: ${lang2}${fw ? `\nFramework: ${fw}` : ''}\n` +
      `Task: ${task2}\nRequirements: ${req}\nExpected output: ${exp}`;
  }

  if (cat.includes('content')) {
    const topic   = advanced.topic ?? idea;
    const aud     = advanced.audience ?? 'general audience';
    const tone    = advanced.tone ?? 'conversational';
    const length  = advanced.length ?? '800-1200 words';
    const goal    = advanced.goal ?? 'inform and engage';
    return `Write content about:\nTopic: ${topic}\nAudience: ${aud}\nTone: ${tone}\nLength: ${length}\nGoal: ${goal}`;
  }

  // Fallback
  return `${idea}\n\nLanguage: ${out}\nBe specific, actionable, and detailed.`;
}

function buildOutputFormat(category: string, style: string, lang: string): string {
  const cat = category.toLowerCase();
  if (cat.includes('image'))   return 'Return the complete image prompt on a single line, ready to paste into Midjourney or Stable Diffusion.';
  if (cat.includes('video'))   return 'Return a structured video prompt with Scene / Camera / Lighting / Style / Mood sections.';
  if (cat.includes('market'))  return 'Return: 1) Hook (one line) 2) Body copy 3) CTA — formatted for the selected platform.';
  if (cat.includes('cod'))     return 'Return clean, commented code with a brief explanation of each key section.';
  if (cat.includes('content')) return 'Return the full article with: Introduction → Main sections → Conclusion. Use H2/H3 headings.';
  return `Return the result in a clear, structured format ${lang === 'Arabic' ? 'in Arabic' : 'in English'}.`;
}

function buildConstraints(category: string, style: string, platform: string | undefined, advanced: Record<string, string>): string {
  const parts: string[] = [];
  if (style) parts.push(`Style: ${style}`);
  if (advanced.negative_prompt) parts.push(`Avoid: ${advanced.negative_prompt}`);
  parts.push('Do not fabricate statistics, brand names, or facts.');
  parts.push('Keep the output specific and actionable — no generic advice.');
  if (platform) parts.push(`Optimised for ${platform}.`);
  return parts.join('\n');
}

function buildNegativePrompt(advanced: Record<string, string>, top: Prompt[]): string {
  const base = 'blurry, low quality, distorted, watermark, text overlay, ugly, pixelated, oversaturated, bad anatomy, extra limbs';
  const custom = advanced.negative_prompt ?? '';
  return custom ? `${base}, ${custom}` : base;
}

function inferBestFor(category: string, top: Prompt[]): string[] {
  const fromTop = top.flatMap(p => p.best_for ?? []).slice(0, 3);
  const cat = category.toLowerCase();
  const defaults: string[] = [];
  if (cat.includes('market'))  defaults.push('Social media ads', 'Brand campaigns');
  if (cat.includes('image'))   defaults.push('AI art generation', 'Product photography');
  if (cat.includes('video'))   defaults.push('Social content', 'Brand storytelling');
  if (cat.includes('cod'))     defaults.push('Developers', 'Technical teams');
  if (cat.includes('content')) defaults.push('Bloggers', 'Content teams');
  return [...new Set([...fromTop, ...defaults])].slice(0, 4);
}

function inferStyleTags(style: string, top: Prompt[], advanced: Record<string, string>): string[] {
  const tags = new Set<string>();
  if (style) tags.add(style);
  if (advanced.visual_style) tags.add(advanced.visual_style);
  if (advanced.tone) tags.add(advanced.tone);
  top.forEach(p => (p.tags ?? []).slice(0, 2).forEach(t => tags.add(t)));
  return [...tags].slice(0, 5);
}
