/**
 * stub.ts — Lightweight stubs replacing the old db.ts (9MB).
 * The actual prompt data lives in Supabase `prompts` table (15,014 records).
 * Original data backed up at: C:\Users\GPU_TECH\Downloads\service-hub-data-backup\data\
 */

export const GOAL_CATEGORIES: Record<string, string> = {
  'Marketing':           'Marketing',
  'Content Writing':     'Content Writing',
  'Coding':              'Coding',
  'Image Generation':    'Image Generation',
  'Video Scripting':     'Video Scripting',
  'Sales':               'Sales',
  'Email':               'Email',
  'Research & Analysis': 'Research & Analysis',
  'Social Media':        'Social Media',
  'SEO':                 'SEO',
  'Business Strategy':   'Business Strategy',
  'Education':           'Education',
  'Customer Service':    'Customer Service',
  'Legal':               'Legal',
  'Finance':             'Finance',
  'General':             'General',
};

export const POPULAR_GOALS: string[] = [
  'Write viral social media posts',
  'Generate Midjourney image prompts',
  'Write a professional email',
  'Create a marketing campaign',
  'Debug and improve code',
  'Write SEO blog content',
  'Generate product descriptions',
  'Create a business plan',
];

export const GOAL_CATEGORY_ICONS: Record<string, string> = {
  'Marketing': '📣',
  'Content Writing': '✍️',
  'Coding': '💻',
  'Image Generation': '🎨',
  'Video Scripting': '🎬',
  'Sales': '💰',
  'Email': '📧',
  'Research & Analysis': '🔬',
  'Social Media': '📱',
  'SEO': '🔍',
  'Business Strategy': '📊',
  'Education': '🎓',
  'Customer Service': '🤝',
  'Legal': '⚖️',
  'Finance': '💹',
  'General': '🌐',
};

export const GOAL_CATEGORY_COLORS: Record<string, string> = {
  'Marketing': '#f97316',
  'Content Writing': '#3b82f6',
  'Coding': '#22c55e',
  'Image Generation': '#9333ea',
  'Video Scripting': '#ec4899',
  'Sales': '#f59e0b',
  'Email': '#14b8a6',
  'Research & Analysis': '#6366f1',
  'Social Media': '#e11d48',
  'SEO': '#0ea5e9',
  'Business Strategy': '#84cc16',
  'Education': '#5DD62C',
  'General': '#64748b',
};

export const JOB_ROLES: Record<string, string> = {
  Marketer:        'Marketer',
  'Content Creator': 'Content Creator',
  Developer:       'Developer',
  Designer:        'Designer',
  Entrepreneur:    'Entrepreneur',
  Student:         'Student',
  Freelancer:      'Freelancer',
  'Agency Owner':  'Agency Owner',
  'E-commerce Seller': 'E-commerce Seller',
  Consultant:      'Consultant',
};

/** Stub — real data is in Supabase */
export const PROMPTS_DB: any[] = [];

export const DB_STATS = {
  total: 15014,
  source: 'supabase',
  note: 'Live data from Supabase — local batch files archived to service-hub-data-backup/',
};

export const TOOL_ICONS: Record<string, string> = {
  ChatGPT: '🤖', Claude: '🧠', Gemini: '✨',
  Midjourney: '🎨', 'Stable Diffusion': '🖼️', 'DALL-E': '🎭',
  Runway: '🎬', ElevenLabs: '🔊', Suno: '🎵',
  'GitHub Copilot': '💻', Cursor: '🖱️',
};
