import type { Prompt } from '@/data/types';

const CATEGORY_AR: Record<string, string> = {
  'Content Creation': 'صناعة المحتوى',
  Marketing: 'التسويق',
  Business: 'الأعمال',
  Sales: 'المبيعات',
  'E-commerce': 'التجارة الإلكترونية',
  Career: 'المسار المهني',
  Education: 'التعليم',
  Design: 'التصميم',
  'Video & Reels': 'الفيديو والريلز',
  Productivity: 'الإنتاجية',
  Automation: 'الأتمتة',
  Freelancing: 'العمل الحر',
  'Coding & Tech': 'البرمجة والتقنية',
  'AI & Machine Learning': 'الذكاء الاصطناعي وتعلم الآلة',
  'Finance & Investing': 'التمويل والاستثمار',
  'Healthcare & Medical': 'الصحة والطب',
  'Legal & Compliance': 'القانون والامتثال',
  'Real Estate': 'العقارات',
  'Mental Health': 'الصحة النفسية',
  'Personal Development': 'تطوير الذات',
  'Sports & Fitness': 'الرياضة واللياقة',
  'Food & Cooking': 'الطعام والطبخ',
  'Travel & Tourism': 'السفر والسياحة',
  Gaming: 'الألعاب',
  'Science & Research': 'العلوم والبحث',
  'Creative Writing': 'الكتابة الإبداعية',
  'Image Generation': 'توليد الصور',
};

const VALUE_AR: Record<string, string> = {
  'Start Here': 'ابدأ من هنا',
  'Quick ways to explore the prompt vault': 'طرق سريعة لاستكشاف مكتبة البرومبتات',
  'By Goal': 'حسب الهدف',
  'Browse prompts by desired outcome': 'تصفح البرومبتات حسب النتيجة المطلوبة',
  'By Industry': 'حسب المجال',
  'Industry-focused prompt collections': 'مجموعات برومبتات مخصصة لكل مجال',
  'By Use Case': 'حسب حالة الاستخدام',
  'Real-world tasks and workflows': 'مهام ومسارات عمل واقعية',
  'Prompt Packs': 'حزم البرومبتات',
  'Premium packs built for a result': 'حزم احترافية مبنية لتحقيق نتيجة محددة',
  Trending: 'الأكثر رواجا',
  'High-demand prompts right now': 'برومبتات مطلوبة بكثرة الآن',
  'Most Useful': 'الأكثر فائدة',
  'High practical value prompts': 'برومبتات ذات قيمة عملية عالية',
  'Beginner Friendly': 'مناسب للمبتدئين',
  'Easy wins to start fast': 'بدايات سهلة وسريعة',
  'Most Time Saving': 'الأكثر توفيرا للوقت',
  'Biggest time-savers in the vault': 'أكبر البرومبتات توفيرا للوقت في المكتبة',
  'Recommended Workflows': 'مسارات عمل مقترحة',
  'Prompt sequences for complete results': 'تسلسل برومبتات للوصول إلى نتائج كاملة',
  'TikTok Creator Pack': 'حزمة صناع محتوى TikTok',
  'Hooks, scripts, CTAs, and editing workflows for viral short-form videos.': 'خطافات وسكريبتات ودعوات لاتخاذ إجراء ومسارات مونتاج للفيديوهات القصيرة واسعة الانتشار.',
  'Instagram Growth Pack': 'حزمة نمو Instagram',
  'Captions, carousel plans, reels ideas, and growth loops for Instagram.': 'كابشنات وخطط كاروسيل وأفكار ريلز وحلقات نمو لـ Instagram.',
  'YouTube Automation Pack': 'حزمة أتمتة YouTube',
  'End-to-end YouTube production workflows with scripts and thumbnails.': 'مسارات إنتاج YouTube كاملة مع السكريبتات والصور المصغرة.',
  'Agency Pack': 'حزمة الوكالات',
  'Client onboarding, proposals, reporting, and delivery systems.': 'أنظمة استقبال العملاء والعروض والتقارير والتسليم.',
  'Student Productivity Pack': 'حزمة إنتاجية الطلاب',
  'Study plans, summaries, exam prep, and learning accelerators.': 'خطط مذاكرة وملخصات وتحضير للاختبارات وتسريع التعلم.',
  'Business Growth Pack': 'حزمة نمو الأعمال',
  'Growth strategies, market analysis, and revenue expansion prompts.': 'استراتيجيات نمو وتحليل سوق وبرومبتات لتوسيع الإيرادات.',
  'E-commerce Conversion Pack': 'حزمة تحويل التجارة الإلكترونية',
  'Product copy, CRO workflows, and conversion optimization.': 'نصوص منتجات ومسارات تحسين التحويل ورفع المبيعات.',
  'AI Automation Pack': 'حزمة أتمتة الذكاء الاصطناعي',
  'Agent workflows, automation plans, and AI operations playbooks.': 'مسارات وكلاء وخطط أتمتة وأدلة تشغيل بالذكاء الاصطناعي.',
  'Content Factory Pack': 'حزمة مصنع المحتوى',
  'Editorial systems, repurposing, and multi-channel content plans.': 'أنظمة تحرير وإعادة توظيف المحتوى وخطط متعددة القنوات.',
  'Freelancer Pack': 'حزمة العمل الحر',
  'Outreach, proposals, pricing, and delivery workflows for freelancers.': 'تواصل وعروض وتسعير ومسارات تسليم للمستقلين.',
  Strategy: 'استراتيجية',
  Script: 'سكريبت',
  Email: 'بريد إلكتروني',
  'Ad Copy': 'نص إعلاني',
  Proposal: 'عرض',
  Checklist: 'قائمة تحقق',
  Template: 'قالب',
  Brief: 'ملخص تنفيذي',
  Analysis: 'تحليل',
  Summary: 'ملخص',
  Code: 'كود',
  Design: 'تصميم',
  Beginner: 'مبتدئ',
  Intermediate: 'متوسط',
  Advanced: 'متقدم',
  'Planning & Strategy': 'التخطيط والاستراتيجية',
  'Research & Analysis': 'البحث والتحليل',
  'Content Production': 'إنتاج المحتوى',
  'Outreach & Sales': 'التواصل والمبيعات',
  Automation: 'الأتمتة',

  // ── Job Roles ──────────────────────────────────────────────────────────────
  'Content Creator': 'صانع المحتوى',
  Marketer: 'مسوّق',
  Entrepreneur: 'رائد أعمال',
  Freelancer: 'مستقل',
  'Sales Professional': 'محترف مبيعات',
  'E-commerce Seller': 'بائع تجارة إلكترونية',
  Designer: 'مصمم',
  Developer: 'مطور',
  Student: 'طالب',
  'Teacher / Trainer': 'معلم / مدرّب',
  'Job Seeker': 'باحث عن عمل',
  'Social Media Manager': 'مدير سوشيال ميديا',
  Copywriter: 'كاتب إعلانات',
  'Agency Owner': 'صاحب وكالة',
  'Coach / Consultant': 'مدرّب / مستشار',
  'Video Creator': 'صانع فيديو',
};

const hasArabic = (value?: string) => Boolean(value && /[\u0600-\u06FF]/.test(value));

export function localizeCategory(value?: string, locale?: string) {
  if (!value || locale !== 'ar') return value ?? '';
  return CATEGORY_AR[value] ?? value;
}

export function localizeValue(value?: string, locale?: string) {
  if (!value || locale !== 'ar') return value ?? '';
  return VALUE_AR[value] ?? CATEGORY_AR[value] ?? value;
}

export function localizeCount(value: number | string, singular: string, locale?: string) {
  return locale === 'ar' ? `${value} ${singular}` : `${value} ${singular}`;
}

export function localizePromptTitle(prompt: Prompt, locale?: string) {
  if (locale !== 'ar') return prompt.title_en;
  if (hasArabic(prompt.title_ar)) return prompt.title_ar;

  const topic =
    localizeValue(prompt.output_type, locale) ||
    localizeValue(prompt.use_case, locale) ||
    localizeValue(prompt.workflow_type, locale) ||
    localizeCategory(prompt.goal_category, locale);

  return topic
    ? `برومبت احترافي: ${topic}`
    : 'برومبت احترافي جاهز للاستخدام';
}

export function localizePromptOutcome(prompt: Prompt, locale?: string) {
  if (locale !== 'ar') return prompt.outcome;
  if (hasArabic(prompt.explanation_ar)) return prompt.explanation_ar;
  const category = localizeCategory(prompt.goal_category, locale);
  const output = localizeValue(prompt.output_type, locale);
  return output
    ? `نتيجة جاهزة للاستخدام في ${output}`
    : `نتيجة عملية ضمن ${category}`;
}
