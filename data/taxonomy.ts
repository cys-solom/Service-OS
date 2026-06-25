// Taxonomy and navigation definitions for Service Hub prompt vault

export const PRIMARY_NAV_ITEMS = [
  {
    id: 'start',
    label: 'Start Here',
    description: 'Quick ways to explore the prompt vault',
  },
  {
    id: 'goal',
    label: 'By Goal',
    description: 'Browse prompts by desired outcome',
  },
  {
    id: 'industry',
    label: 'By Industry',
    description: 'Industry-focused prompt collections',
  },
  {
    id: 'use-case',
    label: 'By Use Case',
    description: 'Real-world tasks and workflows',
  },
  {
    id: 'packs',
    label: 'Prompt Packs',
    description: 'Premium packs built for a result',
  },
  {
    id: 'trending',
    label: 'Trending',
    description: 'High-demand prompts right now',
  },
  {
    id: 'useful',
    label: 'Most Useful',
    description: 'High practical value prompts',
  },
  {
    id: 'beginner',
    label: 'Beginner Friendly',
    description: 'Easy wins to start fast',
  },
  {
    id: 'time-saving',
    label: 'Most Time Saving',
    description: 'Biggest time-savers in the vault',
  },
  {
    id: 'workflows',
    label: 'Recommended Workflows',
    description: 'Prompt sequences for complete results',
  },
];

export const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;

export const TIME_SAVED_OPTIONS = [
  { value: '15', label: '15+ min saved' },
  { value: '30', label: '30+ min saved' },
  { value: '45', label: '45+ min saved' },
  { value: '60', label: '60+ min saved' },
];

export const OUTPUT_TYPE_RULES: Array<{ type: string; keywords: string[] }> = [
  { type: 'Strategy', keywords: ['strategy', 'plan', 'roadmap', 'framework'] },
  { type: 'Script', keywords: ['script', 'dialogue', 'hook', 'voiceover'] },
  { type: 'Email', keywords: ['email', 'newsletter', 'sequence'] },
  { type: 'Ad Copy', keywords: ['ad', 'ads', 'campaign', 'headline', 'cta'] },
  { type: 'Proposal', keywords: ['proposal', 'pitch', 'offer'] },
  { type: 'Checklist', keywords: ['checklist', 'steps', 'process'] },
  { type: 'Template', keywords: ['template', 'outline', 'structure'] },
  { type: 'Brief', keywords: ['brief', 'creative brief', 'spec'] },
  { type: 'Analysis', keywords: ['analysis', 'audit', 'review', 'evaluate'] },
  { type: 'Summary', keywords: ['summary', 'summarize', 'recap', 'notes'] },
  { type: 'Code', keywords: ['code', 'api', 'function', 'script'] },
  { type: 'Design', keywords: ['design', 'visual', 'brand', 'ui', 'ux'] },
];

export const PROMPT_PACKS = [
  {
    id: 'tiktok-creator',
    name: 'TikTok Creator Pack',
    description: 'Hooks, scripts, CTAs, and editing workflows for viral short-form videos.',
    keywords: ['tiktok', 'short-form', 'viral', 'hook', 'reels', 'shorts'],
  },
  {
    id: 'instagram-growth',
    name: 'Instagram Growth Pack',
    description: 'Captions, carousel plans, reels ideas, and growth loops for Instagram.',
    keywords: ['instagram', 'carousel', 'caption', 'reels', 'stories'],
  },
  {
    id: 'youtube-automation',
    name: 'YouTube Automation Pack',
    description: 'End-to-end YouTube production workflows with scripts and thumbnails.',
    keywords: ['youtube', 'thumbnail', 'long-form', 'automation', 'channel'],
  },
  {
    id: 'agency',
    name: 'Agency Pack',
    description: 'Client onboarding, proposals, reporting, and delivery systems.',
    keywords: ['agency', 'client', 'retainer', 'proposal', 'onboarding'],
  },
  {
    id: 'student-productivity',
    name: 'Student Productivity Pack',
    description: 'Study plans, summaries, exam prep, and learning accelerators.',
    keywords: ['student', 'study', 'exam', 'flashcard', 'summary'],
  },
  {
    id: 'business-growth',
    name: 'Business Growth Pack',
    description: 'Growth strategies, market analysis, and revenue expansion prompts.',
    keywords: ['business', 'growth', 'strategy', 'revenue', 'market'],
  },
  {
    id: 'ecommerce-conversion',
    name: 'E-commerce Conversion Pack',
    description: 'Product copy, CRO workflows, and conversion optimization.',
    keywords: ['e-commerce', 'shopify', 'amazon', 'product', 'conversion'],
  },
  {
    id: 'ai-automation',
    name: 'AI Automation Pack',
    description: 'Agent workflows, automation plans, and AI operations playbooks.',
    keywords: ['automation', 'agent', 'workflow', 'zapier', 'crew'],
  },
  {
    id: 'content-factory',
    name: 'Content Factory Pack',
    description: 'Editorial systems, repurposing, and multi-channel content plans.',
    keywords: ['content', 'calendar', 'repurpose', 'editorial'],
  },
  {
    id: 'freelancer',
    name: 'Freelancer Pack',
    description: 'Outreach, proposals, pricing, and delivery workflows for freelancers.',
    keywords: ['freelance', 'client', 'proposal', 'pricing', 'contract'],
  },
];

export const QUICK_WORKFLOW_LABELS = [
  'Planning & Strategy',
  'Research & Analysis',
  'Content Production',
  'Outreach & Sales',
  'Automation',
];
