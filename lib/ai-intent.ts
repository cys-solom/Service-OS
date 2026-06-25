/* ================================================================
   AI Intent Engine v2 — Smart NLP for Arabic + English
   Offline, no external API, works with the SearchEngine index.

   Strategy:
   1. Extract ALL meaningful words from free text (not just patterns)
   2. Map Arabic words → English search tokens (bilingual dictionary)
   3. Detect category from keyword overlap, not single pattern match
   4. Weight: exact keyword match > partial > category fallback
   5. Build a rich multi-token query for the SearchEngine
   ================================================================ */

export interface IntentResult {
  query: string;
  category?: string;
  tool?: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  chips: string[];
  understood: { ar: string; en: string };
  confidence: number;
}

// ─────────────────────────────────────────────────────────────────
// BILINGUAL DICTIONARY — Arabic word → English search tokens
// This is the core of the "smart" part: understanding Arabic
// ─────────────────────────────────────────────────────────────────

const AR_TO_EN: Record<string, string[]> = {
  // General
  'اكتب': ['write', 'create'],
  'أكتب': ['write', 'create'],
  'عايز': ['create', 'generate', 'write'],
  'أريد': ['create', 'generate'],
  'محتاج': ['need', 'create'],
  'اعمل': ['create', 'generate', 'make'],
  'أعمل': ['create', 'generate'],
  'ساعدني': ['help', 'guide'],
  'كيف': ['how', 'guide', 'tutorial'],
  'نصيحة': ['advice', 'tips', 'guide'],
  'خطوات': ['steps', 'guide', 'process'],
  'ابدأ': ['start', 'beginner', 'launch'],

  // Video
  'فيديو': ['video', 'script', 'content'],
  'سكريبت': ['script', 'video', 'write'],
  'هوك': ['hook', 'opening', 'viral'],
  'فيروسي': ['viral', 'trending', 'hooks'],
  'ريلز': ['reels', 'short', 'video'],
  'تيكتوك': ['tiktok', 'short', 'reels', 'script'],
  'تيك': ['tiktok'],
  'توك': ['tiktok'],
  'يوتيوب': ['youtube', 'video', 'script', 'channel'],
  'شورتس': ['shorts', 'short', 'video'],
  'قصير': ['short', 'brief', 'quick'],
  'طويل': ['long', 'full', 'detailed'],
  'مونتاج': ['editing', 'video', 'cut'],
  'سيناريو': ['script', 'scenario', 'story'],

  // Social Media
  'انستجرام': ['instagram', 'caption', 'content'],
  'انستا': ['instagram', 'caption', 'social'],
  'كابشن': ['caption', 'instagram', 'post'],
  'كاروسيل': ['carousel', 'instagram', 'slides'],
  'ستوري': ['story', 'instagram', 'content'],
  'تويتر': ['twitter', 'tweet', 'thread'],
  'لينكدإن': ['linkedin', 'professional', 'post'],
  'لينكدان': ['linkedin', 'professional', 'networking'],
  'فيسبوك': ['facebook', 'ad', 'post', 'social'],
  'سناب': ['snapchat', 'story', 'content'],
  'بوست': ['post', 'content', 'social'],
  'منشور': ['post', 'content', 'publish'],
  'جمهور': ['audience', 'followers', 'growth'],
  'متابعين': ['followers', 'growth', 'audience'],
  'نمو': ['growth', 'increase', 'scale'],

  // Marketing & Ads
  'تسويق': ['marketing', 'campaign', 'promotion'],
  'إعلان': ['ad', 'advertisement', 'campaign'],
  'اعلان': ['ad', 'advertisement'],
  'إعلانات': ['ads', 'advertising', 'campaigns'],
  'حملة': ['campaign', 'marketing', 'launch'],
  'ترويج': ['promotion', 'marketing', 'brand'],
  'علامة': ['brand', 'branding', 'identity'],
  'هوية': ['brand', 'identity', 'design'],
  'استهداف': ['targeting', 'audience', 'ads'],
  'كليكات': ['clicks', 'ctr', 'ads', 'performance'],
  'تحويل': ['conversion', 'cro', 'sales', 'funnel'],
  'مسار': ['funnel', 'pipeline', 'journey'],
  'قمع': ['funnel', 'sales', 'pipeline'],
  'عائد': ['roi', 'return', 'revenue'],
  'استثمار': ['investment', 'roi', 'revenue'],

  // Sales
  'مبيعات': ['sales', 'selling', 'revenue'],
  'بيع': ['sell', 'sales', 'close'],
  'عميل': ['client', 'customer', 'sales'],
  'عملاء': ['clients', 'customers', 'audience'],
  'إغلاق': ['closing', 'sales', 'deal'],
  'عرض': ['proposal', 'pitch', 'offer'],
  'اقتراح': ['proposal', 'pitch', 'offer'],
  'سعر': ['pricing', 'price', 'cost'],
  'تسعير': ['pricing', 'price', 'sales'],
  'مفاوضة': ['negotiation', 'deal', 'sales'],
  'اعتراض': ['objection', 'handling', 'sales'],

  // Content & Writing
  'محتوى': ['content', 'creation', 'writing'],
  'كتابة': ['writing', 'copywriting', 'content'],
  'مقال': ['article', 'blog', 'writing'],
  'بلوج': ['blog', 'article', 'content'],
  'نشرة': ['newsletter', 'email', 'content'],
  'إيميل': ['email', 'outreach', 'sequence'],
  'ايميل': ['email', 'sequence', 'outreach'],
  'رسالة': ['email', 'message', 'outreach'],
  'نص': ['copy', 'text', 'writing'],
  'نصوص': ['copy', 'copywriting', 'content'],
  'وصف': ['description', 'copy', 'product'],
  'قصة': ['story', 'storytelling', 'narrative'],
  'عنوان': ['headline', 'title', 'hook'],
  'تسلسل': ['sequence', 'series', 'flow'],
  'رد': ['reply', 'response', 'email'],

  // E-commerce & Products
  'منتج': ['product', 'ecommerce', 'description'],
  'منتجات': ['products', 'ecommerce', 'store'],
  'متجر': ['store', 'ecommerce', 'shop'],
  'أمازون': ['amazon', 'listing', 'ecommerce'],
  'شوبيفاي': ['shopify', 'ecommerce', 'store'],
  'تجارة': ['commerce', 'business', 'ecommerce'],
  'إلكترونية': ['ecommerce', 'online', 'digital'],
  'عربة': ['cart', 'abandoned', 'ecommerce'],
  'مخزون': ['inventory', 'stock', 'product'],
  'تقييم': ['review', 'rating', 'feedback'],
  'تقييمات': ['reviews', 'ratings', 'feedback'],

  // Business & Strategy
  'بيزنس': ['business', 'company', 'startup'],
  'أعمال': ['business', 'operations', 'company'],
  'عمل': ['business', 'work', 'job'],
  'شركة': ['company', 'business', 'corporate'],
  'استراتيجية': ['strategy', 'plan', 'business'],
  'خطة': ['plan', 'strategy', 'roadmap'],
  'تخطيط': ['planning', 'strategy', 'roadmap'],
  'نمذجة': ['modeling', 'framework', 'business'],
  'إجراء': ['procedure', 'sop', 'process'],
  'عمليات': ['operations', 'process', 'systems'],
  'بداية': ['startup', 'launch', 'new'],
  'مشروع': ['project', 'startup', 'business'],
  'شراكة': ['partnership', 'collaboration', 'deal'],
  'تمويل': ['funding', 'investment', 'startup'],
  'مستثمر': ['investor', 'pitch', 'funding'],

  // Career & Jobs
  'سيرة': ['resume', 'cv', 'career'],
  'ذاتية': ['resume', 'cv', 'portfolio'],
  'مقابلة': ['interview', 'job', 'career'],
  'وظيفة': ['job', 'career', 'employment'],
  'مهنة': ['career', 'profession', 'job'],
  'راتب': ['salary', 'negotiation', 'compensation'],
  'ترقية': ['promotion', 'career', 'growth'],
  'تقديم': ['apply', 'application', 'job'],
  'لينكد': ['linkedin', 'professional', 'network'],

  // Education & Learning
  'دراسة': ['study', 'learning', 'education'],
  'تعلم': ['learn', 'study', 'skill'],
  'امتحان': ['exam', 'test', 'study'],
  'اختبار': ['test', 'exam', 'quiz'],
  'ملخص': ['summary', 'notes', 'study'],
  'شرح': ['explanation', 'tutorial', 'guide'],
  'درس': ['lesson', 'tutorial', 'guide'],
  'دورة': ['course', 'training', 'learning'],
  'مهارة': ['skill', 'learning', 'development'],
  'لغة': ['language', 'learning', 'translation'],

  // Coding & Tech
  'برمجة': ['coding', 'programming', 'development'],
  'كود': ['code', 'programming', 'development'],
  'تطوير': ['development', 'coding', 'build'],
  'تطبيق': ['app', 'application', 'development'],
  'موقع': ['website', 'web', 'development'],
  'واجهة': ['ui', 'interface', 'design'],
  'قاعدة': ['database', 'data', 'backend'],
  'بيانات': ['data', 'database', 'analysis'],
  'خوارزمية': ['algorithm', 'code', 'logic'],
  'مشكلة': ['bug', 'error', 'debug', 'fix'],
  'خطأ': ['bug', 'error', 'debug'],
  'نشر': ['deploy', 'publish', 'launch'],

  // Design
  'تصميم': ['design', 'visual', 'graphics'],
  'جرافيك': ['graphic', 'design', 'visual'],
  'شعار': ['logo', 'brand', 'design'],
  'لوجو': ['logo', 'brand', 'design'],
  'ألوان': ['colors', 'palette', 'design'],
  'خط': ['font', 'typography', 'design'],
  'بوستر': ['poster', 'graphic', 'design'],
  'عرض تقديمي': ['presentation', 'slides', 'pitch'],
  'سلايد': ['slide', 'presentation', 'pitch'],

  // AI & Tools
  'ذكاء': ['ai', 'artificial', 'machine'],
  'اصطناعي': ['ai', 'machine', 'learning'],
  'بروميت': ['prompt', 'ai', 'chatgpt'],
  'برومبت': ['prompt', 'ai', 'generation'],
  'شات جي بي تي': ['chatgpt', 'ai', 'gpt'],

  // Freelancing
  'فريلانس': ['freelance', 'freelancer', 'independent'],
  'مستقل': ['freelance', 'independent', 'contractor'],
  'خدمة': ['service', 'offer', 'freelance'],
  'بورتفوليو': ['portfolio', 'showcase', 'work'],
  'عميل جديد': ['new client', 'outreach', 'acquisition'],

  // Automation
  'أتمتة': ['automation', 'workflow', 'automate'],
  'اتمتة': ['automation', 'workflow', 'bot'],
  'بوت': ['bot', 'automation', 'chatbot'],
  'روبوت': ['robot', 'automation', 'bot'],
  'سير': ['workflow', 'process', 'flow'],

  // Finance
  'مالية': ['finance', 'financial', 'money'],
  'ميزانية': ['budget', 'finance', 'money'],
  'أرباح': ['profit', 'revenue', 'earnings'],
  'نفقات': ['expenses', 'cost', 'budget'],
  'تمويل_مالي': ['funding', 'investment', 'finance'],

  // Health
  'صحة': ['health', 'wellness', 'medical'],
  'لياقة': ['fitness', 'health', 'workout'],
  'تمرين': ['workout', 'exercise', 'fitness'],
  'نظام': ['diet', 'nutrition', 'plan'],

  // Real Estate
  'عقارات': ['real estate', 'property', 'listing'],
  'شقة': ['apartment', 'property', 'rental'],
  'إيجار': ['rental', 'lease', 'property'],

  // Hospitality
  'مطعم': ['restaurant', 'food', 'hospitality'],
  'فندق': ['hotel', 'hospitality', 'travel'],
  'سياحة': ['tourism', 'travel', 'hospitality'],
};

// ─────────────────────────────────────────────────────────────────
// CATEGORY KEYWORD SIGNALS — which categories each keyword suggests
// ─────────────────────────────────────────────────────────────────

const CATEGORY_SIGNALS: Array<{
  keywords: string[];
  category: string;
  chips: string[];
  label: { ar: string; en: string };
}> = [
  {
    keywords: ['tiktok', 'reels', 'shorts', 'short', 'viral', 'hook', 'trending'],
    category: 'Video & Reels',
    chips: ['🎬 سكريبت', '🔥 هوك فيروسي', '📲 كابشن', '📈 نمو'],
    label: { ar: 'محتوى فيديو قصير', en: 'Short-form video' },
  },
  {
    keywords: ['youtube', 'channel', 'subscriber', 'thumbnail', 'long-form'],
    category: 'Video & Reels',
    chips: ['📝 سكريبت يوتيوب', '🖼️ ثامب نيل', '📌 عنوان', '💬 تعليقات'],
    label: { ar: 'محتوى يوتيوب', en: 'YouTube content' },
  },
  {
    keywords: ['instagram', 'caption', 'carousel', 'story', 'reel', 'followers', 'growth'],
    category: 'Content Creation',
    chips: ['📸 كابشن', '🎠 كاروسيل', '📱 ستوري', '📈 نمو'],
    label: { ar: 'محتوى انستجرام', en: 'Instagram content' },
  },
  {
    keywords: ['linkedin', 'professional', 'network', 'thought', 'leadership'],
    category: 'Career',
    chips: ['💼 بوست احترافي', '🤝 تواصل', '🏆 تميّز', '📊 كيس ستادي'],
    label: { ar: 'محتوى لينكدإن', en: 'LinkedIn content' },
  },
  {
    keywords: ['email', 'newsletter', 'sequence', 'subject', 'open rate', 'outreach', 'cold'],
    category: 'Marketing',
    chips: ['📧 سطر موضوع', '📬 تسلسل', '✅ CTA قوي', '🔄 متابعة'],
    label: { ar: 'تسويق بالإيميل', en: 'Email marketing' },
  },
  {
    keywords: ['ad', 'ads', 'advertising', 'campaign', 'facebook', 'google', 'paid', 'cpc', 'ctr', 'targeting'],
    category: 'Marketing',
    chips: ['📢 نص إعلاني', '🎯 استهداف', '💰 ROI', '🔁 A/B'],
    label: { ar: 'إعلانات مدفوعة', en: 'Paid advertising' },
  },
  {
    keywords: ['marketing', 'brand', 'seo', 'content marketing', 'funnel', 'lead', 'promotion'],
    category: 'Marketing',
    chips: ['📈 استراتيجية', '🔍 SEO', '🎯 هدف', '📊 تحليل'],
    label: { ar: 'التسويق والعلامة التجارية', en: 'Marketing & branding' },
  },
  {
    keywords: ['sales', 'sell', 'close', 'pitch', 'proposal', 'deal', 'client', 'customer', 'objection', 'negotiation'],
    category: 'Sales',
    chips: ['🤝 عرض مبيعات', '💡 اعتراضات', '📈 إغلاق', '📧 تواصل'],
    label: { ar: 'المبيعات والعملاء', en: 'Sales & closing' },
  },
  {
    keywords: ['product', 'ecommerce', 'store', 'shopify', 'amazon', 'listing', 'cart', 'abandoned', 'shop', 'description'],
    category: 'E-commerce',
    chips: ['🛒 وصف منتج', '📦 قائمة أمازون', '🔁 عربة مهجورة', '⭐ تقييمات'],
    label: { ar: 'التجارة الإلكترونية', en: 'E-commerce' },
  },
  {
    keywords: ['resume', 'cv', 'interview', 'job', 'career', 'salary', 'hire', 'application', 'portfolio'],
    category: 'Career',
    chips: ['📄 سيرة ذاتية', '🎤 مقابلة', '💰 راتب', '🏆 لينكدإن'],
    label: { ar: 'المسيرة المهنية', en: 'Career development' },
  },
  {
    keywords: ['study', 'exam', 'learn', 'education', 'summary', 'notes', 'course', 'skill', 'tutorial'],
    category: 'Education',
    chips: ['📚 ملخص', '🗂️ بطاقات', '📝 خطة مذاكرة', '🎓 شرح'],
    label: { ar: 'التعليم والمذاكرة', en: 'Education & learning' },
  },
  {
    keywords: ['code', 'coding', 'programming', 'developer', 'api', 'bug', 'debug', 'build', 'app', 'web', 'software'],
    category: 'Coding & Tech',
    chips: ['💻 كود', '🐛 تصحيح', '🔍 مراجعة', '🚀 نشر'],
    label: { ar: 'البرمجة والتطوير', en: 'Coding & development' },
  },
  {
    keywords: ['design', 'ui', 'ux', 'logo', 'brand identity', 'graphic', 'visual', 'color', 'typography'],
    category: 'Design',
    chips: ['🎨 هوية بصرية', '🖼️ لوجو', '📐 UI/UX', '🖌️ جرافيك'],
    label: { ar: 'التصميم والهوية', en: 'Design & branding' },
  },
  {
    keywords: ['freelance', 'freelancer', 'independent', 'contractor', 'proposal', 'pricing', 'upwork', 'fiverr'],
    category: 'Freelancing',
    chips: ['💼 عرض سعر', '📧 تواصل عملاء', '💰 تسعير', '⭐ بورتفوليو'],
    label: { ar: 'العمل الحر', en: 'Freelancing' },
  },
  {
    keywords: ['automation', 'workflow', 'bot', 'zapier', 'make', 'n8n', 'system', 'process', 'automate'],
    category: 'Automation',
    chips: ['⚙️ سير عمل', '🤖 بوت', '🔄 أتمتة', '📊 تكامل'],
    label: { ar: 'الأتمتة والأنظمة', en: 'Automation & workflows' },
  },
  {
    keywords: ['business', 'strategy', 'plan', 'startup', 'company', 'revenue', 'growth', 'operations', 'sop'],
    category: 'Business',
    chips: ['📊 استراتيجية', '💼 خطة عمل', '🚀 نمو', '⚙️ عمليات'],
    label: { ar: 'إدارة الأعمال', en: 'Business strategy' },
  },
  {
    keywords: ['ai', 'chatgpt', 'claude', 'gemini', 'gpt', 'llm', 'prompt', 'machine learning'],
    category: 'AI & Machine Learning',
    chips: ['🤖 ChatGPT', '🧠 Claude', '⚡ Gemini', '✨ برومبتات'],
    label: { ar: 'الذكاء الاصطناعي', en: 'AI & machine learning' },
  },
  {
    keywords: ['content', 'write', 'writing', 'article', 'blog', 'copy', 'copywriting', 'script'],
    category: 'Content Creation',
    chips: ['✍️ مقال', '📰 بلوج', '📣 كوبي رايتنج', '🎬 سكريبت'],
    label: { ar: 'إنشاء المحتوى', en: 'Content creation' },
  },
];

// ─────────────────────────────────────────────────────────────────
// TOOL PATTERNS
// ─────────────────────────────────────────────────────────────────

const TOOL_PATTERNS: Array<{ pattern: RegExp; tool: string }> = [
  { pattern: /chatgpt|gpt-?4|openai|شات جي بي تي/i, tool: 'ChatGPT' },
  { pattern: /claude|anthropic/i, tool: 'Claude' },
  { pattern: /gemini|google ai/i, tool: 'Gemini' },
  { pattern: /midjourney|مدجورني/i, tool: 'Midjourney' },
  { pattern: /canva|كانفا/i, tool: 'Canva' },
  { pattern: /notion|نوشن/i, tool: 'Notion' },
  { pattern: /zapier/i, tool: 'Zapier' },
  { pattern: /shopify|شوبيفاي/i, tool: 'Shopify' },
  { pattern: /amazon|أمازون/i, tool: 'Amazon' },
];

const DIFFICULTY_PATTERNS: Array<{ pattern: RegExp; level: 'Beginner' | 'Intermediate' | 'Advanced' }> = [
  { pattern: /(مبتدئ|beginner|سهل|easy|بسيط|simple|أول مرة|للمبتدئ|جديد)/i, level: 'Beginner' },
  { pattern: /(متوسط|intermediate|medium)/i, level: 'Intermediate' },
  { pattern: /(متقدم|advanced|expert|احترافي|pro|خبير|محترف)/i, level: 'Advanced' },
];

// ─────────────────────────────────────────────────────────────────
// STOP WORDS — ignore these in the query
// ─────────────────────────────────────────────────────────────────

const STOP_WORDS = new Set([
  'من', 'في', 'على', 'إلى', 'أو', 'و', 'ل', 'ب', 'ك', 'لا', 'لو',
  'ان', 'أن', 'عن', 'مع', 'هل', 'هو', 'هي', 'أنا', 'نحن', 'انت',
  'the', 'a', 'an', 'for', 'of', 'to', 'in', 'on', 'at', 'or', 'and',
  'is', 'are', 'i', 'my', 'me', 'how', 'can', 'can', 'need', 'want',
]);

// ─────────────────────────────────────────────────────────────────
// MAIN PARSE FUNCTION
// ─────────────────────────────────────────────────────────────────

export function parseIntent(userInput: string): IntentResult {
  const text = userInput.trim();
  if (!text) {
    return { query: '', chips: [], understood: { ar: '', en: '' }, confidence: 0 };
  }

  // 1. Split into tokens
  const rawTokens = text
    .toLowerCase()
    .replace(/[،,\.!\?؟]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  // 2. Translate Arabic tokens → English
  const enTokens: string[] = [];

  for (const tok of rawTokens) {
    const mapped = AR_TO_EN[tok];
    if (mapped) {
      enTokens.push(...mapped);
    } else {
      // Keep token as-is if it's already English or unknown
      enTokens.push(tok);
    }
  }

  // Deduplicate
  const uniqueEnTokens = [...new Set(enTokens)];

  // 3. Score each category by keyword overlap
  let bestCategory: (typeof CATEGORY_SIGNALS)[number] | undefined;
  let bestScore = 0;

  for (const cat of CATEGORY_SIGNALS) {
    let score = 0;
    for (const kw of cat.keywords) {
      // Check if any en token contains or matches this keyword
      for (const tok of uniqueEnTokens) {
        if (tok.includes(kw) || kw.includes(tok)) {
          score += tok === kw ? 2 : 1; // exact match bonus
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = cat;
    }
  }

  // 4. Detect tool & difficulty
  let detectedTool: string | undefined;
  for (const t of TOOL_PATTERNS) {
    if (t.pattern.test(text)) { detectedTool = t.tool; break; }
  }

  let detectedDifficulty: IntentResult['difficulty'];
  for (const d of DIFFICULTY_PATTERNS) {
    if (d.pattern.test(text)) { detectedDifficulty = d.level; break; }
  }

  // 5. Build rich search query
  // Use: all unique English tokens + category tokens for better recall
  const catBoost = bestCategory?.keywords.slice(0, 4) ?? [];
  const queryTokens = [...new Set([...uniqueEnTokens, ...catBoost])];
  const query = queryTokens.join(' ').trim() || text;

  // 6. Build chips
  const chips: string[] = bestCategory?.chips?.slice(0, 4) ?? [
    '⭐ الأفضل تقييماً',
    '🌱 للمبتدئين',
    '⏱ يوفر وقت',
  ];
  if (detectedTool) chips.push(`🔧 ${detectedTool} فقط`);

  // 7. Confidence
  const confidence = Math.min(
    0.4 + (bestScore > 0 ? Math.min(bestScore * 0.12, 0.4) : 0) +
    (detectedTool ? 0.1 : 0) + (detectedDifficulty ? 0.1 : 0),
    1
  );

  return {
    query,
    category: bestCategory?.category,
    tool: detectedTool,
    difficulty: detectedDifficulty,
    chips,
    understood: bestCategory?.label ?? {
      ar: `"${text.slice(0, 50)}${text.length > 50 ? '...' : ''}"`,
      en: `"${text.slice(0, 50)}${text.length > 50 ? '...' : ''}"`,
    },
    confidence,
  };
}
