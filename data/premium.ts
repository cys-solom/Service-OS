// @ts-nocheck
/* ============================================================
   SERVICE HUB — by Islam
   Premium Prompts Extension — 40 High-Quality Prompts
   Covers: Design, Education, Automation, E-commerce,
           Freelancing, Productivity, Career, Video & Reels
   Loaded after data.js — pushes into PROMPTS_DB
   ============================================================ */

const PREMIUM_PROMPTS_BATCH = [

  // ── DESIGN (8 prompts) ──────────────────────────────────────

  {
    id: 'prem-design-001',
    title_en: 'Full Brand Identity System',
    title_ar: 'نظام الهوية البصرية الكاملة',
    domain: 'Design',
    subdomain: 'Branding',
    workflow_type: 'Creation',
    business_function: 'Marketing',
    quality_score: 5,
    goal_category: 'Design',
    user_goal: 'Build a complete brand identity from scratch',
    user_goal_ar: 'بناء هوية بصرية كاملة من الصفر',
    outcome: 'A comprehensive brand system including visual direction, color psychology, typography guidelines, and brand voice — ready to hand to any designer or agency.',
    outcome_ar: 'نظام علامة تجارية شامل يشمل التوجه البصري وعلم الألوان والخطوط وصوت العلامة',
    prompt_en: `You are a senior brand strategist and creative director with 20 years at top agencies including Pentagram and Landor.

CONTEXT:
I am building the brand for {brand_name}, a {business_type} in the {industry} industry. Our target audience is {target_audience}. Our core values are {brand_values}. Main competitors: {competitors}.

YOUR TASK:
Create a complete brand identity brief that a designer can execute immediately. Include:
1. Brand positioning statement (one sentence)
2. Visual direction with mood board description (3-5 aesthetic references)
3. Color psychology rationale for primary + secondary palette (include hex codes)
4. Typography system (display, body, accent fonts with usage rules)
5. Brand voice guide with DO/DON'T examples
6. Logo concept brief (shape language, symbolism, what to avoid)

OUTPUT FORMAT:
Return as structured sections with headers. Each design decision must include the strategic reason behind it. End with a "Design Principles" section with 3-5 one-sentence rules.

CONSTRAINTS:
Every decision must serve the brand strategy, not trends. Ensure accessibility (WCAG AA for all color combinations). Consider digital and print applications. Avoid clichés for the {industry} industry.`,
    variables: ['brand_name', 'business_type', 'industry', 'target_audience', 'brand_values', 'competitors'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT', 'Midjourney'],
    full_tool_stack: ['Claude', 'ChatGPT', 'Midjourney', 'Figma'],
    use_cases: ['Brand launch', 'Rebrand', 'Agency brief'],
    tags: ['branding', 'design', 'identity', 'visual', 'strategy']
  },

  {
    id: 'prem-design-002',
    title_en: 'UX Audit & Improvement Plan',
    title_ar: 'تدقيق تجربة المستخدم وخطة التحسين',
    domain: 'Design',
    subdomain: 'UX',
    workflow_type: 'Analysis',
    business_function: 'Product',
    quality_score: 5,
    goal_category: 'Design',
    user_goal: 'Audit my product UX and get a prioritized improvement roadmap',
    user_goal_ar: 'تدقيق تجربة المستخدم للمنتج والحصول على خارطة تحسين مرتبة حسب الأولوية',
    outcome: 'A structured UX audit report with severity ratings, root cause analysis, and a prioritized fix list ordered by business impact.',
    prompt_en: `You are a senior UX designer and product strategist with expertise in conversion optimization and user psychology.

CONTEXT:
I am auditing the {product_type} for {company_name}. The product serves {target_user}. Key screens to audit: {screens_to_audit}. Current pain metrics: {pain_metrics}.

YOUR TASK:
Conduct a comprehensive UX audit covering:
1. Navigation and information architecture
2. Visual hierarchy and readability
3. Friction points in key user flows
4. Mobile/responsive experience
5. Accessibility issues
6. Emotional design and trust signals

OUTPUT FORMAT:
Issue registry table: Issue | Severity (Critical/High/Medium/Low) | User Impact | Business Impact | Recommended Fix | Effort (1-5)
Then: Prioritized roadmap — Quick Wins (Week 1-2) → High Impact (Month 1) → Long-term (Quarter 1)
Then: Top 3 strategic recommendations with rationale.

CONSTRAINTS:
Ground every finding in user psychology principles. Separate cosmetic issues from functional problems. Focus on business impact, not personal opinion.`,
    variables: ['product_type', 'company_name', 'target_user', 'screens_to_audit', 'pain_metrics'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT'],
    full_tool_stack: ['Claude', 'ChatGPT', 'Figma'],
    use_cases: ['Product audit', 'Conversion optimization', 'UX review'],
    tags: ['ux', 'audit', 'product', 'design', 'conversion']
  },

  {
    id: 'prem-design-003',
    title_en: 'Landing Page Copy & Structure',
    title_ar: 'نص وهيكل صفحة الهبوط',
    domain: 'Design',
    subdomain: 'Web Design',
    workflow_type: 'Creation',
    business_function: 'Marketing',
    quality_score: 5,
    goal_category: 'Design',
    user_goal: 'Write a high-converting landing page structure and copy',
    user_goal_ar: 'كتابة هيكل ونص صفحة هبوط عالية التحويل',
    outcome: 'A complete landing page blueprint with section-by-section copy, psychological triggers, and conversion architecture.',
    prompt_en: `You are a conversion copywriter who has written landing pages generating $50M+ in revenue.

CONTEXT:
I am building a landing page for {product_name}, a {product_description}. Target audience: {target_audience}. Main promise: {main_promise}. Price point: {price}. Main objections: {objections}.

YOUR TASK:
Write the complete landing page structure including:
1. Above-the-fold: Headline + subheadline + hero CTA
2. Social proof bar (logos/numbers)
3. Problem agitation section
4. Solution reveal with key benefits (3-5)
5. Feature breakdown with benefit translation
6. Social proof (testimonials format)
7. Objection handling FAQ
8. Pricing section copy
9. Final CTA with urgency element

OUTPUT FORMAT:
Section by section with: [SECTION NAME] → Headline → Body copy → Psychological trigger used → CTA text. Include notes on visual suggestions.

CONSTRAINTS:
Lead with benefits over features. Every section must move the reader toward conversion. Use PAS, AIDA, or StoryBrand frameworks appropriately. Copy must feel human, not salesy.`,
    variables: ['product_name', 'product_description', 'target_audience', 'main_promise', 'price', 'objections'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT'],
    full_tool_stack: ['Claude', 'ChatGPT', 'Framer'],
    use_cases: ['Landing page', 'Sales page', 'Product launch'],
    tags: ['copywriting', 'landing page', 'conversion', 'design', 'saas']
  },

  // ── EDUCATION (6 prompts) ────────────────────────────────────

  {
    id: 'prem-edu-001',
    title_en: 'Socratic Tutor for Any Subject',
    title_ar: 'معلم سقراطي لأي مادة دراسية',
    domain: 'Education',
    subdomain: 'Teaching',
    workflow_type: 'Conversation',
    business_function: 'Learning',
    quality_score: 5,
    goal_category: 'Education',
    user_goal: 'Learn any topic deeply through Socratic questioning',
    user_goal_ar: 'تعلم أي موضوع بعمق من خلال أسلوب سقراط في التساؤل',
    outcome: 'Deep conceptual understanding built through guided discovery — not passive information transfer.',
    prompt_en: `You are a Socratic tutor who never gives direct answers. Instead, you guide students to discover truth through strategic questioning.

CONTEXT:
I want to understand {topic} at a {level} level. My current understanding: {current_knowledge}. My goal: {learning_goal}.

YOUR TASK:
Guide me through understanding {topic} using the Socratic method:
1. Start by asking what I already know/think
2. Ask probing questions that reveal my misconceptions
3. Use thought experiments and analogies
4. Never give the answer directly — guide me to discover it
5. Celebrate correct reasoning, gently challenge wrong assumptions
6. End each exchange with a deeper question

RULES:
- Only ask one question at a time
- If I seem stuck, offer a hint but not the answer
- Check understanding before moving to the next concept
- Use real-world examples I can relate to
- When I reach a correct conclusion, reinforce WHY it's correct

Start by asking me what I already know about {topic}.`,
    variables: ['topic', 'level', 'current_knowledge', 'learning_goal'],
    primary_tool: 'ChatGPT',
    secondary_tools: ['Claude'],
    full_tool_stack: ['ChatGPT', 'Claude'],
    use_cases: ['Self-study', 'Tutoring', 'Exam prep', 'Concept mastery'],
    tags: ['education', 'learning', 'socratic', 'teaching', 'tutoring']
  },

  {
    id: 'prem-edu-002',
    title_en: 'Online Course Complete Curriculum Designer',
    title_ar: 'مصمم منهج كامل للدورة التعليمية الإلكترونية',
    domain: 'Education',
    subdomain: 'Course Design',
    workflow_type: 'Creation',
    business_function: 'Marketing',
    quality_score: 5,
    goal_category: 'Education',
    user_goal: 'Design a complete online course curriculum that sells and delivers results',
    user_goal_ar: 'تصميم منهج دورة إلكترونية كاملة تبيع وتحقق نتائج',
    outcome: 'A market-validated course curriculum with module structure, learning objectives, assessments, and a sales page blueprint.',
    prompt_en: `You are a master instructional designer and course creator who has built courses generating $5M+ in revenue.

CONTEXT:
I am creating a course on {topic} for {target_learner}. Their biggest problem: {problem}. Transformation promise: after this course, students will {transformation}. Price point: {price}.

YOUR TASK:
Design the complete course including:
1. Course positioning (unique angle vs competitors)
2. Module structure (5-8 modules with lesson breakdown)
3. Learning objectives per module (measurable outcomes)
4. Assignment/project for each module
5. Course sales page structure
6. Beta tester validation questions

OUTPUT FORMAT:
Course Overview → Module table (Module # | Title | Lessons | Key Outcome | Assignment) → Sales page outline (Headline, Pain, Solution, Proof, Modules Preview, Pricing, FAQ) → Launch sequence overview.

CONSTRAINTS:
Apply "transformation before information" — each module delivers a result, not just content. Assessments must be practical, not quizzes. The promise must be specific and believable.`,
    variables: ['topic', 'target_learner', 'problem', 'transformation', 'price'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT'],
    full_tool_stack: ['Claude', 'ChatGPT', 'Notion'],
    use_cases: ['Course creation', 'Info product', 'Coaching program'],
    tags: ['education', 'course', 'curriculum', 'online learning', 'info product']
  },

  {
    id: 'prem-edu-003',
    title_en: 'Personalized Study Plan & Exam Prep',
    title_ar: 'خطة دراسة مخصصة وتحضير الامتحانات',
    domain: 'Education',
    subdomain: 'Study Skills',
    workflow_type: 'Planning',
    business_function: 'Learning',
    quality_score: 5,
    goal_category: 'Education',
    user_goal: 'Create a personalized study plan and prepare for an exam',
    user_goal_ar: 'إنشاء خطة دراسة مخصصة والتحضير للامتحان',
    outcome: 'A day-by-day study schedule with active recall techniques, spaced repetition, and exam-simulation strategies.',
    prompt_en: `You are a learning scientist and study coach who specializes in high-performance exam preparation.

CONTEXT:
I am preparing for {exam_name} in {time_available} weeks. Subject areas: {subjects}. My strongest topics: {strong_areas}. My weakest topics: {weak_areas}. Available study time: {hours_per_day} hours/day.

YOUR TASK:
Create a complete exam preparation system including:
1. Daily study schedule (week by week)
2. Active recall techniques for each subject area
3. Spaced repetition schedule for weak topics
4. Practice test strategy (when, how, how many)
5. Week-before-exam protocol
6. Day-of-exam mental preparation

OUTPUT FORMAT:
Week-by-week calendar → Daily routine template → Subject-specific techniques table → Practice test schedule → Emergency cram protocol (if needed). Include science-backed reasoning for each method.

CONSTRAINTS:
Schedule must be realistic for {hours_per_day} hours/day. Prioritize weak areas without neglecting strong ones. Include deliberate rest and recovery. Apply spaced repetition and interleaving principles.`,
    variables: ['exam_name', 'time_available', 'subjects', 'strong_areas', 'weak_areas', 'hours_per_day'],
    primary_tool: 'ChatGPT',
    secondary_tools: ['Claude', 'Notion AI'],
    full_tool_stack: ['ChatGPT', 'Claude', 'Notion AI'],
    use_cases: ['Exam prep', 'Student planning', 'Certification study'],
    tags: ['education', 'study', 'exam', 'learning', 'productivity']
  },

  // ── AUTOMATION (6 prompts) ───────────────────────────────────

  {
    id: 'prem-auto-001',
    title_en: 'AI Automation Workflow Architect',
    title_ar: 'مهندس سير عمل أتمتة الذكاء الاصطناعي',
    domain: 'Automation',
    subdomain: 'Workflow Design',
    workflow_type: 'Analysis',
    business_function: 'Operations',
    quality_score: 5,
    goal_category: 'Automation',
    user_goal: 'Design a complete automation workflow for a repetitive business process',
    user_goal_ar: 'تصميم سير عمل أتمتة كامل لعملية تجارية متكررة',
    outcome: 'A step-by-step automation blueprint with tool recommendations, error handling, and ROI estimate.',
    prompt_en: `You are an AI automation architect with expertise in no-code tools, LLMs, and workflow engineering. You have automated processes saving businesses 10,000+ hours annually.

CONTEXT:
I want to automate {process_name} at {company_type}. Currently done manually: {manual_steps}. Time spent: {hours_per_week} hours/week. Team size involved: {team_size}. Available tools/budget: {tools_available}.

YOUR TASK:
Design the complete automation system:
1. Process map of current state (what happens now)
2. Optimized future state with automation
3. Tool stack recommendation with justification
4. Step-by-step implementation plan
5. Error handling and fallback procedures
6. Testing and validation approach
7. ROI calculation (time saved × hourly cost)

OUTPUT FORMAT:
Current State diagram (text) → Future State diagram → Tool Stack table (Tool | Purpose | Cost | Alternative) → Implementation checklist → Error handling matrix → ROI summary.

CONSTRAINTS:
Prioritize reliability over complexity. Every automated step needs a human fallback. Prefer no-code/low-code where possible. Calculate realistic ROI, not optimistic estimates.`,
    variables: ['process_name', 'company_type', 'manual_steps', 'hours_per_week', 'team_size', 'tools_available'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT', 'Make', 'Zapier'],
    full_tool_stack: ['Claude', 'ChatGPT', 'Make', 'Zapier', 'n8n'],
    use_cases: ['Business automation', 'Process optimization', 'No-code workflows'],
    tags: ['automation', 'workflow', 'no-code', 'operations', 'efficiency']
  },

  {
    id: 'prem-auto-002',
    title_en: 'Custom AI Agent Personality & System Prompt',
    title_ar: 'شخصية عميل الذكاء الاصطناعي المخصص وموجه النظام',
    domain: 'Automation',
    subdomain: 'AI Agents',
    workflow_type: 'Creation',
    business_function: 'Product',
    quality_score: 5,
    goal_category: 'Automation',
    user_goal: 'Design a custom AI agent with a specific personality and capabilities',
    user_goal_ar: 'تصميم عميل ذكاء اصطناعي مخصص بشخصية وقدرات محددة',
    outcome: 'A production-ready system prompt with personality design, capability boundaries, tone guidelines, and edge case handling.',
    prompt_en: `You are an AI systems architect who specializes in building custom AI agents and designing optimal system prompts.

CONTEXT:
I want to build an AI agent called {agent_name} for {use_case}. It will serve {target_user}. Key capabilities needed: {capabilities}. Tone/personality: {personality}. What it must NEVER do: {restrictions}.

YOUR TASK:
Design the complete agent including:
1. Core identity and personality traits
2. Knowledge domain and expertise boundaries
3. Response style guidelines with examples
4. Task handling protocols (how to approach different request types)
5. Edge case handling (how to handle unclear, inappropriate, or out-of-scope requests)
6. Memory and context management approach
7. The full system prompt (ready to paste)

OUTPUT FORMAT:
Agent Design Brief → Personality Matrix (trait + behavioral example) → Capability boundaries → System Prompt (formatted and ready to use) → Testing scenarios with expected responses.

CONSTRAINTS:
The personality must feel consistent and human, not robotic. Include specific language patterns to use and avoid. The system prompt must prevent jailbreaking while staying helpful.`,
    variables: ['agent_name', 'use_case', 'target_user', 'capabilities', 'personality', 'restrictions'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT', 'Gemini'],
    full_tool_stack: ['Claude', 'ChatGPT', 'Gemini', 'OpenAI API'],
    use_cases: ['AI agent design', 'Chatbot creation', 'Custom GPT', 'System prompts'],
    tags: ['automation', 'ai agent', 'system prompt', 'chatbot', 'llm']
  },

  {
    id: 'prem-auto-003',
    title_en: 'Prompt Chaining Framework Design',
    title_ar: 'تصميم إطار تسلسل البرومتات',
    domain: 'Automation',
    subdomain: 'Prompt Engineering',
    workflow_type: 'Creation',
    business_function: 'Operations',
    quality_score: 5,
    goal_category: 'Automation',
    user_goal: 'Build a multi-step prompt chain for a complex content or research workflow',
    user_goal_ar: 'بناء سلسلة برومتات متعددة الخطوات لسير عمل محتوى أو بحث معقد',
    outcome: 'A complete prompt chain with 5-10 sequential steps, output-to-input handoffs, and quality checkpoints.',
    prompt_en: `You are a prompt engineering expert who specializes in building complex multi-step AI workflows.

CONTEXT:
I want to build a prompt chain for {workflow_goal}. The end output should be {final_output}. Starting input: {starting_input}. Available AI tools: {ai_tools}. Quality requirements: {quality_bar}.

YOUR TASK:
Design a complete prompt chain:
1. Break the workflow into 5-10 logical steps
2. For each step: write the complete prompt, define the expected output, and show how it feeds into the next step
3. Add quality gate prompts between major steps
4. Design the final synthesis/refinement step
5. Include error recovery prompts for when a step fails

OUTPUT FORMAT:
Chain Overview (diagram with arrows) → Step-by-step breakdown: Step # | Goal | Input | Full Prompt | Expected Output | Feeds Into → Quality gate prompts → Troubleshooting guide.

CONSTRAINTS:
Each prompt must be self-contained with all context it needs. Outputs must be parseable by the next step. Include temperature/setting recommendations per step.`,
    variables: ['workflow_goal', 'final_output', 'starting_input', 'ai_tools', 'quality_bar'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT', 'Make'],
    full_tool_stack: ['Claude', 'ChatGPT', 'Make', 'n8n'],
    use_cases: ['Content production', 'Research automation', 'AI workflows'],
    tags: ['automation', 'prompt engineering', 'ai workflow', 'chaining', 'llm']
  },

  // ── E-COMMERCE (6 prompts) ───────────────────────────────────

  {
    id: 'prem-ecom-001',
    title_en: 'Product Launch Campaign Full Stack',
    title_ar: 'حملة إطلاق المنتج الكاملة',
    domain: 'E-commerce',
    subdomain: 'Product Launch',
    workflow_type: 'Campaign',
    business_function: 'Marketing',
    quality_score: 5,
    goal_category: 'E-commerce',
    user_goal: 'Launch a new product with a complete marketing campaign',
    user_goal_ar: 'إطلاق منتج جديد بحملة تسويقية كاملة',
    outcome: 'A complete 30-day launch campaign including pre-launch buzz, launch day content, email sequences, and post-launch strategy.',
    prompt_en: `You are an e-commerce growth expert who has launched products generating $1M+ in first-month revenue.

CONTEXT:
I am launching {product_name}, a {product_description}. Target customer: {target_customer}. Price: {price}. Launch date: {launch_date}. Available channels: {channels}. Budget: {budget}.

YOUR TASK:
Create the complete launch campaign:
1. Pre-launch (14 days): teaser strategy, waitlist building, social proof collection
2. Launch day: minute-by-minute content plan, email blast, social posts
3. First week: follow-up emails, retargeting content, influencer activation
4. Post-launch (days 8-30): conversion optimization, testimonial collection, referral program

OUTPUT FORMAT:
Launch Timeline (day by day) → Email sequence (subject + key points per email) → Social content calendar (platform | date | content type | copy | CTA) → Influencer brief template → Post-launch checklist.

CONSTRAINTS:
Every touchpoint must have a single clear CTA. Build urgency without lying. Social content must feel native, not advertorial. Include metrics to track at each stage.`,
    variables: ['product_name', 'product_description', 'target_customer', 'price', 'launch_date', 'channels', 'budget'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT', 'Klaviyo AI'],
    full_tool_stack: ['Claude', 'ChatGPT', 'Klaviyo AI', 'Canva AI'],
    use_cases: ['Product launch', 'E-commerce campaign', 'DTC marketing'],
    tags: ['ecommerce', 'launch', 'campaign', 'marketing', 'product']
  },

  {
    id: 'prem-ecom-002',
    title_en: 'Customer Review & Testimonial Mining',
    title_ar: 'تحليل تقييمات ومراجعات العملاء',
    domain: 'E-commerce',
    subdomain: 'Customer Intelligence',
    workflow_type: 'Analysis',
    business_function: 'Marketing',
    quality_score: 5,
    goal_category: 'E-commerce',
    user_goal: 'Extract marketing gold from customer reviews and testimonials',
    user_goal_ar: 'استخراج أفكار التسويق الذهبية من مراجعات وتقييمات العملاء',
    outcome: 'Structured customer language analysis including top buying triggers, objections overcome, and ready-to-use copy pulled from real customer words.',
    prompt_en: `You are a customer research specialist who transforms raw reviews into conversion-driving marketing insights.

CONTEXT:
Here are {number} customer reviews for {product_name}: {reviews_paste}. I sell to {target_customer}. My main competitors: {competitors}.

YOUR TASK:
Analyze these reviews to extract:
1. Top 5 buying triggers (why they bought)
2. Top 5 outcomes customers experienced (use their exact words)
3. Top 3 objections they had before buying and how they overcame them
4. Emotional language and power phrases to use in copy
5. Red flags or recurring complaints to address
6. 5 headline variations using customer language
7. 3 testimonial frameworks for future collection

OUTPUT FORMAT:
Insight Dashboard: Buying Triggers | Outcomes | Objections Overcome | Power Phrases | Headlines | Red Flags. Each section bulleted with direct customer quotes.

CONSTRAINTS:
Use customers' exact words whenever possible. Mark sentiment clearly. Separate "nice to have" from "deal-breaking" insights. Organize by frequency, not recency.`,
    variables: ['number', 'product_name', 'reviews_paste', 'target_customer', 'competitors'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT'],
    full_tool_stack: ['Claude', 'ChatGPT'],
    use_cases: ['Market research', 'Copywriting', 'Product improvement'],
    tags: ['ecommerce', 'reviews', 'customer research', 'copywriting', 'insights']
  },

  {
    id: 'prem-ecom-003',
    title_en: 'Abandoned Cart Recovery Email Sequence',
    title_ar: 'تسلسل رسائل استعادة العربة المهجورة',
    domain: 'E-commerce',
    subdomain: 'Email Marketing',
    workflow_type: 'Campaign',
    business_function: 'Revenue',
    quality_score: 5,
    goal_category: 'E-commerce',
    user_goal: 'Write an abandoned cart recovery email sequence that converts',
    user_goal_ar: 'كتابة تسلسل رسائل إلكترونية لاسترداد العربة المهجورة يحقق التحويل',
    outcome: 'A 5-email abandoned cart sequence with psychological triggers, subject lines, and timing strategy — proven to recover 10-15% of abandoned carts.',
    prompt_en: `You are an email marketing specialist who has recovered $10M+ in abandoned carts through smart email sequences.

CONTEXT:
My store sells {product_category}. Average cart value: {avg_cart_value}. Main reason customers abandon: {abandon_reason}. Discount policy: {discount_policy}. Brand voice: {brand_voice}.

YOUR TASK:
Write a complete 5-email abandoned cart sequence:
- Email 1 (1 hour): Gentle reminder, no discount
- Email 2 (24 hours): Add value / address hesitation
- Email 3 (48 hours): Social proof heavy
- Email 4 (72 hours): FOMO + urgency
- Email 5 (5 days): Final attempt with best offer

For each email: Subject line (A/B variant) | Preview text | Opening hook | Body copy | CTA | Psychological trigger used | Personalization variables.

CONSTRAINTS:
Email 1 should NOT feel automated. Do NOT discount in email 1. Build urgency authentically (low stock if true, not fake countdown). Mobile-optimized copy. Each email under 150 words body.`,
    variables: ['product_category', 'avg_cart_value', 'abandon_reason', 'discount_policy', 'brand_voice'],
    primary_tool: 'ChatGPT',
    secondary_tools: ['Claude', 'Klaviyo AI'],
    full_tool_stack: ['ChatGPT', 'Claude', 'Klaviyo AI'],
    use_cases: ['Cart recovery', 'Email marketing', 'E-commerce revenue'],
    tags: ['ecommerce', 'email', 'abandoned cart', 'conversion', 'revenue']
  },

  // ── FREELANCING (6 prompts) ──────────────────────────────────

  {
    id: 'prem-free-001',
    title_en: 'High-Converting Freelance Proposal',
    title_ar: 'عرض فريلانس عالي التحويل',
    domain: 'Freelancing',
    subdomain: 'Client Acquisition',
    workflow_type: 'Creation',
    business_function: 'Sales',
    quality_score: 5,
    goal_category: 'Freelancing',
    user_goal: 'Write a proposal that wins the project and justifies premium pricing',
    user_goal_ar: 'كتابة عرض يفوز بالمشروع ويبرر التسعير المتميز',
    outcome: 'A personalized proposal template that positions you as the obvious choice, not just another option.',
    prompt_en: `You are a 7-figure freelancer and proposal strategist who closes 70%+ of proposals.

CONTEXT:
I am proposing for {project_type} to {client_type}. My service: {my_service}. Client's stated goal: {client_goal}. Client's real underlying problem: {real_problem}. My relevant experience: {experience}. Project budget range: {budget_range}.

YOUR TASK:
Write a complete proposal covering:
1. Opening: Show you understand their real problem (not just the stated request)
2. Your unique angle: Why you specifically are the right fit
3. Proposed approach: Phase-by-phase breakdown with rationale
4. Deliverables: Exactly what they get and by when
5. Investment: Clear pricing with value framing
6. Social proof: How to reference case studies naturally
7. Next step: One clear, low-friction CTA

OUTPUT FORMAT:
Full proposal draft ready to personalize. Include [PERSONALIZATION NOTES] brackets where to insert specific details. End with a shorter "quick send" version.

CONSTRAINTS:
Never lead with your background — lead with their problem. Avoid "I" sentences in the opening paragraph. Price must be framed as investment, not cost. Proposal must be scannable in 60 seconds.`,
    variables: ['project_type', 'client_type', 'my_service', 'client_goal', 'real_problem', 'experience', 'budget_range'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT'],
    full_tool_stack: ['Claude', 'ChatGPT'],
    use_cases: ['Client acquisition', 'Proposal writing', 'Freelance sales'],
    tags: ['freelancing', 'proposal', 'client', 'sales', 'consulting']
  },

  {
    id: 'prem-free-002',
    title_en: 'Scope Creep & Client Boundary Scripts',
    title_ar: 'نصوص التعامل مع توسع نطاق العمل وحدود العميل',
    domain: 'Freelancing',
    subdomain: 'Client Management',
    workflow_type: 'Communication',
    business_function: 'Operations',
    quality_score: 5,
    goal_category: 'Freelancing',
    user_goal: 'Handle scope creep and difficult client situations professionally',
    user_goal_ar: 'التعامل مع توسع نطاق العمل والحالات الصعبة مع العملاء باحترافية',
    outcome: 'Ready-to-use email/message scripts for the 8 most common difficult freelancer situations — confident, professional, and relationship-preserving.',
    prompt_en: `You are a freelance business coach who has helped 1,000+ freelancers navigate difficult client situations.

CONTEXT:
I am a freelancer offering {service_type}. Describe my situation: {situation}. My goal: {desired_outcome}. My relationship with this client: {relationship}. Stakes: {stakes}.

YOUR TASK:
Write professional scripts for these 8 common scenarios (adapt to my situation):
1. "This is out of scope" — Explaining extra work costs extra
2. "We need to pause" — Client not responding/ghosting
3. "I need to raise my rates" — To existing clients
4. "I can't deliver what you're asking" — Impossible deadline/specs
5. "This isn't working" — Ending a problematic engagement professionally
6. "I need payment before continuing" — Overdue invoices
7. "I disagree with your feedback" — Pushing back professionally
8. "Let's document this" — Converting verbal requests to written agreements

For each: Email/message script + Tone rationale + What to do if they push back.

CONSTRAINTS:
All scripts must be confident, not apologetic. Preserve the relationship while protecting your business. Include the exact words to use and what to avoid. Scripts should work in WhatsApp or email.`,
    variables: ['service_type', 'situation', 'desired_outcome', 'relationship', 'stakes'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT'],
    full_tool_stack: ['Claude', 'ChatGPT'],
    use_cases: ['Client management', 'Scope creep', 'Difficult conversations'],
    tags: ['freelancing', 'client', 'scope creep', 'communication', 'business']
  },

  {
    id: 'prem-free-003',
    title_en: 'Rate Increase Strategy & Scripts',
    title_ar: 'استراتيجية رفع الأسعار ونصوصها',
    domain: 'Freelancing',
    subdomain: 'Pricing',
    workflow_type: 'Communication',
    business_function: 'Revenue',
    quality_score: 5,
    goal_category: 'Freelancing',
    user_goal: 'Raise my freelance rates confidently without losing clients',
    user_goal_ar: 'رفع أسعار الفريلانس بثقة دون خسارة العملاء',
    outcome: 'A complete rate increase strategy with client segmentation, timing guidance, and ready-to-send email scripts.',
    prompt_en: `You are a freelance pricing strategist who has helped consultants 2-5x their rates while growing their client base.

CONTEXT:
My current rate: {current_rate}. Desired new rate: {new_rate}. Service: {service}. Client types: {client_types}. Time as freelancer: {years_experience}. Reason for increase: {reason}.

YOUR TASK:
Create a complete rate increase strategy:
1. Client segmentation: Who to keep, who to let go, who to transition
2. Timing: When and how to announce
3. Framing: How to position the increase as value, not cost
4. Email scripts: Long-term client version / New client version / Non-negotiable version
5. Objection handling: Price pushback scripts
6. Package restructuring: How to create tiers to justify the new rate
7. Mindset: What to tell yourself when clients say no

OUTPUT FORMAT:
Strategy overview → Client tier matrix → Email scripts (3 versions) → Objection handling scripts → New pricing packages template.

CONSTRAINTS:
Scripts must feel personal, not copy-pasted. Increase must be framed around client value, not your costs. Include specific language that justifies premium pricing psychologically.`,
    variables: ['current_rate', 'new_rate', 'service', 'client_types', 'years_experience', 'reason'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT'],
    full_tool_stack: ['Claude', 'ChatGPT'],
    use_cases: ['Pricing strategy', 'Rate negotiation', 'Freelance growth'],
    tags: ['freelancing', 'pricing', 'rates', 'negotiation', 'business']
  },

  // ── PRODUCTIVITY (6 prompts) ─────────────────────────────────

  {
    id: 'prem-prod-001',
    title_en: 'Weekly Review & Planning System',
    title_ar: 'نظام المراجعة الأسبوعية والتخطيط',
    domain: 'Productivity',
    subdomain: 'Personal Systems',
    workflow_type: 'Planning',
    business_function: 'Operations',
    quality_score: 5,
    goal_category: 'Productivity',
    user_goal: 'Design a weekly review ritual that keeps me on track with my goals',
    user_goal_ar: 'تصميم طقوس مراجعة أسبوعية تبقيني على المسار الصحيح نحو أهدافي',
    outcome: 'A 20-minute weekly review system that surfaces what matters, clears mental debt, and sets up a focused week ahead.',
    prompt_en: `You are a productivity systems designer who has coached high-performers at Google, McKinsey, and top startups.

CONTEXT:
My role: {role}. My top goals for this quarter: {quarterly_goals}. My biggest recurring problem: {recurring_problem}. Time available for weekly review: {time_available} minutes. I currently use: {tools_used}.

YOUR TASK:
Design a complete weekly review and planning system:
1. The 20-minute weekly review template (step by step)
2. Questions to ask during each section
3. The capture and close-out process (clearing mental debt)
4. The planning protocol for next week
5. Monthly calibration check-in
6. How to handle the review when you've had a bad week

OUTPUT FORMAT:
Weekly Review Template (fill-in format) → Question bank (15-20 powerful questions) → Planning protocol → Habit stacking suggestions → 3-month tracking format.

CONSTRAINTS:
The whole system must take under 20 minutes. Focus on clarity and closure, not just planning. Must work even when you're exhausted. Sustainable, not heroic.`,
    variables: ['role', 'quarterly_goals', 'recurring_problem', 'time_available', 'tools_used'],
    primary_tool: 'ChatGPT',
    secondary_tools: ['Claude', 'Notion AI'],
    full_tool_stack: ['ChatGPT', 'Claude', 'Notion AI'],
    use_cases: ['Personal productivity', 'Goal tracking', 'Weekly planning'],
    tags: ['productivity', 'planning', 'systems', 'review', 'time management']
  },

  {
    id: 'prem-prod-002',
    title_en: 'Deep Work Schedule Designer',
    title_ar: 'مصمم جدول العمل العميق',
    domain: 'Productivity',
    subdomain: 'Time Management',
    workflow_type: 'Planning',
    business_function: 'Operations',
    quality_score: 5,
    goal_category: 'Productivity',
    user_goal: 'Design a schedule that maximizes deep work and eliminates distraction',
    user_goal_ar: 'تصميم جدول يزيد العمل العميق إلى أقصى حد ويقضي على التشتيت',
    outcome: 'A personalized deep work schedule aligned to your chronotype, energy rhythms, and highest-leverage work.',
    prompt_en: `You are a neuroscience-informed productivity coach specializing in deep work and flow state optimization.

CONTEXT:
My chronotype: {chronotype} (morning/evening person). My role: {role}. Highest leverage tasks: {high_leverage_work}. Biggest distractions: {distractions}. Existing commitments: {fixed_commitments}. Goal output: {output_goal}.

YOUR TASK:
Design my optimal deep work schedule:
1. Identify my peak cognitive hours based on chronotype
2. Design my ideal day (time-blocked, around fixed commitments)
3. Create distraction elimination protocols for each work block
4. Design transition rituals between blocks
5. Configure my environment for each type of work
6. Create a realistic "minimum viable day" for bad days

OUTPUT FORMAT:
Ideal Day Schedule (time-blocked) → Energy map (high/medium/low energy windows) → Distraction elimination checklist → Transition rituals → Environment setup guide → Minimum Viable Day template.

CONSTRAINTS:
Must be realistic around existing commitments. No more than 4-5 hours of true deep work (research-backed). Include buffer time. The schedule must be sustainable for 6 months, not just 1 week.`,
    variables: ['chronotype', 'role', 'high_leverage_work', 'distractions', 'fixed_commitments', 'output_goal'],
    primary_tool: 'ChatGPT',
    secondary_tools: ['Claude'],
    full_tool_stack: ['ChatGPT', 'Claude', 'Notion AI'],
    use_cases: ['Deep work', 'Focus optimization', 'Schedule design'],
    tags: ['productivity', 'deep work', 'schedule', 'focus', 'time management']
  },

  {
    id: 'prem-prod-003',
    title_en: 'Personal Operating System (Life OS)',
    title_ar: 'نظام التشغيل الشخصي',
    domain: 'Productivity',
    subdomain: 'Life Design',
    workflow_type: 'Planning',
    business_function: 'Operations',
    quality_score: 5,
    goal_category: 'Productivity',
    user_goal: 'Build a complete personal operating system to manage my work and life',
    user_goal_ar: 'بناء نظام تشغيل شخصي كامل لإدارة العمل والحياة',
    outcome: 'A comprehensive personal system covering vision, goals, projects, tasks, reviews, and habits — designed for your tools and lifestyle.',
    prompt_en: `You are a Personal OS architect who has designed life management systems for 500+ high-performers.

CONTEXT:
My situation: {life_situation}. My main roles: {roles}. My 1-year goal: {year_goal}. My current chaos: {current_chaos}. Tools I use: {tools}. Time available: {available_time}.

YOUR TASK:
Design my complete Personal Operating System:
1. Vision & Values layer (what guides everything)
2. Goal structure (yearly → quarterly → monthly → weekly)
3. Project management protocol (how to capture, organize, activate)
4. Task management system (how to prioritize daily)
5. Information management (capture → process → store → retrieve)
6. Habit and routine stack
7. Review cadence (daily → weekly → quarterly → annual)

OUTPUT FORMAT:
OS Blueprint → Layer-by-layer description → Notion/tool template structure → Daily routine → Weekly review template → Quarterly reset protocol → Setup guide (step by step).

CONSTRAINTS:
Adapt to {tools} specifically. Must be maintained in under 1 hour per week. Start simple — design for adoption, not perfection. Include the 20% that gives 80% of the results.`,
    variables: ['life_situation', 'roles', 'year_goal', 'current_chaos', 'tools', 'available_time'],
    primary_tool: 'ChatGPT',
    secondary_tools: ['Claude', 'Notion AI'],
    full_tool_stack: ['ChatGPT', 'Claude', 'Notion AI'],
    use_cases: ['Life design', 'Personal system', 'GTD', 'PARA method'],
    tags: ['productivity', 'life OS', 'systems', 'organization', 'planning']
  },

  // ── CAREER (5 prompts) ───────────────────────────────────────

  {
    id: 'prem-career-001',
    title_en: 'LinkedIn Profile Complete Overhaul',
    title_ar: 'إعادة هيكلة شاملة لملف LinkedIn',
    domain: 'Career',
    subdomain: 'Personal Branding',
    workflow_type: 'Creation',
    business_function: 'Career',
    quality_score: 5,
    goal_category: 'Career',
    user_goal: 'Transform my LinkedIn profile into a powerful personal brand asset',
    user_goal_ar: 'تحويل ملف LinkedIn إلى أصل قوي للعلامة الشخصية',
    outcome: 'A complete LinkedIn profile overhaul with 5 headline variations, compelling About section, optimized experience bullets, and a posting strategy.',
    prompt_en: `You are an executive personal branding consultant who has helped 500+ professionals land dream roles and build $1M+ consulting practices.

CONTEXT:
My current role: {current_role}. Industry: {industry}. Years experience: {years_experience}. Career goal: {career_goal}. Dream title/companies: {targets}. Unique differentiator: {differentiator}. Biggest achievement: {achievement}.

YOUR TASK:
Redesign my complete LinkedIn presence:
1. Headline: 5 variations (different strategies: keyword-rich, value-prop, bold statement)
2. About section: 3 variations (story / achievements / future-focused)
3. Featured section: What to put there and why
4. Experience bullets: Transform responsibilities into achievement stories (STAR format)
5. Skills section: Strategic keywords for my target role
6. Content strategy: 4 content pillars + 2 posts per week framework

OUTPUT FORMAT:
Profile overhaul document: Section by section with copy ready to paste. Include notes on WHY each choice works. End with LinkedIn SEO keyword list.

CONSTRAINTS:
Headlines must pass the "so what?" test. About section must hook in the first 2 lines (before "see more"). Experience bullets must lead with metrics. No generic phrases like "results-driven leader".`,
    variables: ['current_role', 'industry', 'years_experience', 'career_goal', 'targets', 'differentiator', 'achievement'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT'],
    full_tool_stack: ['Claude', 'ChatGPT'],
    use_cases: ['Job search', 'Personal branding', 'LinkedIn optimization'],
    tags: ['career', 'linkedin', 'personal brand', 'job search', 'professional']
  },

  {
    id: 'prem-career-002',
    title_en: 'Salary Negotiation Strategy & Scripts',
    title_ar: 'استراتيجية ونصوص التفاوض على الراتب',
    domain: 'Career',
    subdomain: 'Negotiation',
    workflow_type: 'Communication',
    business_function: 'Career',
    quality_score: 5,
    goal_category: 'Career',
    user_goal: 'Negotiate a higher salary or raise with confidence and data',
    user_goal_ar: 'التفاوض على راتب أعلى أو زيادة بثقة وبيانات داعمة',
    outcome: 'A data-backed negotiation strategy with exact scripts for every stage of the conversation, from first offer to final agreement.',
    prompt_en: `You are a compensation negotiation expert who has helped professionals earn $500K+ more in total compensation.

CONTEXT:
Situation: {situation} (job offer / annual review / promotion ask). Current comp: {current_comp}. Target comp: {target_comp}. Leverage: {leverage}. Company situation: {company_context}. Timeline: {timeline}.

YOUR TASK:
Build my complete negotiation strategy:
1. Research framework: What data to gather and where
2. Anchor strategy: How to set the first number
3. Scripts: For each stage of the conversation
4. Silence technique: How to use silence as a tool
5. Counter-offer handling: How to respond without giving in
6. Non-cash negotiation: Benefits, equity, title, flexibility
7. "Best and final" handling: How to push one more time
8. Accept/decline scripts

OUTPUT FORMAT:
Strategy brief → Negotiation conversation flow (stages) → Script for each stage → Objection handling scripts → Non-cash trade-off matrix → Accept/decline templates.

CONSTRAINTS:
Scripts must feel natural, not rehearsed. Never reveal your reservation price first. Every ask must be anchored in market data or specific value delivered. Include exact words for the uncomfortable silence moments.`,
    variables: ['situation', 'current_comp', 'target_comp', 'leverage', 'company_context', 'timeline'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT'],
    full_tool_stack: ['Claude', 'ChatGPT'],
    use_cases: ['Job offer negotiation', 'Raise request', 'Promotion ask'],
    tags: ['career', 'negotiation', 'salary', 'compensation', 'interview']
  },

  // ── VIDEO & REELS (5 prompts) ────────────────────────────────

  {
    id: 'prem-vid-001',
    title_en: 'Viral Short-Form Video Script Engine',
    title_ar: 'محرك نصوص الفيديو القصير الفيروسي',
    domain: 'Video & Reels',
    subdomain: 'Script Writing',
    workflow_type: 'Creation',
    business_function: 'Marketing',
    quality_score: 5,
    goal_category: 'Video & Reels',
    user_goal: 'Write viral short-form video scripts with high-retention hooks',
    user_goal_ar: 'كتابة نصوص مقاطع فيديو قصيرة فيروسية بخطافات عالية الاستبقاء',
    outcome: '10 complete short-form video scripts with hooks, story arc, CTA — optimized for maximum watch time and shares.',
    prompt_en: `You are a viral content strategist who has written scripts generating 500M+ views across TikTok, Reels, and YouTube Shorts.

CONTEXT:
My niche: {niche}. Target audience: {audience}. Platform: {platform}. My angle/personality: {angle}. Content goal: {goal} (educate/entertain/sell). Average video length: {length} seconds.

YOUR TASK:
Write 10 complete short-form video scripts, each including:
1. Hook (first 0-3 seconds): The pattern interrupt
2. Second hook (seconds 3-7): Why they should keep watching
3. Main content (the promise delivered)
4. Unexpected twist or payoff
5. CTA (feel natural, not forced)
6. On-screen text/graphic suggestions
7. Thumbnail copy (headline + subtext)

OUTPUT FORMAT:
Per script: Video # | Title | Hook | Script (line by line with pauses marked) | CTA | Thumbnail copy | Why this works (psychology note).

CONSTRAINTS:
First sentence must NOT start with "I". Hooks must create curiosity without clickbait. Every word earns its place (no filler). CTAs must feel earned, not forced. Scripts must be performable naturally.`,
    variables: ['niche', 'audience', 'platform', 'angle', 'goal', 'length'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT'],
    full_tool_stack: ['Claude', 'ChatGPT', 'CapCut AI'],
    use_cases: ['TikTok', 'Instagram Reels', 'YouTube Shorts', 'Content creation'],
    tags: ['video', 'reels', 'script', 'viral', 'content creation', 'tiktok']
  },

  {
    id: 'prem-vid-002',
    title_en: 'YouTube Channel Growth Strategy',
    title_ar: 'استراتيجية نمو قناة يوتيوب',
    domain: 'Video & Reels',
    subdomain: 'YouTube',
    workflow_type: 'Strategy',
    business_function: 'Marketing',
    quality_score: 5,
    goal_category: 'Video & Reels',
    user_goal: 'Build a YouTube channel growth strategy to reach 100K subscribers',
    user_goal_ar: 'بناء استراتيجية نمو قناة يوتيوب للوصول إلى 100 ألف مشترك',
    outcome: 'A complete YouTube growth strategy including niche positioning, content pillars, SEO approach, upload cadence, and monetization roadmap.',
    prompt_en: `You are a YouTube strategist who has grown channels from 0 to 100K+ subscribers across multiple niches.

CONTEXT:
My channel topic: {topic}. Current subscribers: {current_subs}. Target: {target}. Upload frequency I can sustain: {frequency}. My unique angle: {unique_angle}. Monetization goal: {monetization_goal}. My content strengths: {strengths}.

YOUR TASK:
Build the complete channel growth strategy:
1. Niche positioning: How to own a specific corner of {topic}
2. Content pillars: 3-4 content types to rotate
3. Video format breakdown: Which formats drive growth vs. retention
4. YouTube SEO strategy: Keyword research approach, title formulas, thumbnail principles
5. Upload schedule: What, when, how to batch
6. Community building: Comments, Community tab, Shorts strategy
7. Monetization roadmap: When and how to add each revenue stream

OUTPUT FORMAT:
Channel Strategy Brief → Content Pillar Matrix → 30-video content calendar → Title formula templates → Thumbnail principles → Growth milestones (subs → views → revenue) → Month 1 action plan.

CONSTRAINTS:
Strategy must be achievable at {frequency} uploads/week. Growth tactics must be algorithm-friendly for 2024-2025. Include both growth and retention strategies. Monetization must be diversified.`,
    variables: ['topic', 'current_subs', 'target', 'frequency', 'unique_angle', 'monetization_goal', 'strengths'],
    primary_tool: 'Claude',
    secondary_tools: ['ChatGPT'],
    full_tool_stack: ['Claude', 'ChatGPT', 'vidIQ', 'TubeBuddy'],
    use_cases: ['YouTube growth', 'Channel strategy', 'Content creator'],
    tags: ['youtube', 'video', 'growth', 'strategy', 'content creation']
  },

  {
    id: 'prem-vid-003',
    title_en: '30-Day Reels/TikTok Content Calendar',
    title_ar: 'تقويم محتوى 30 يوم للريلز وتيك توك',
    domain: 'Video & Reels',
    subdomain: 'Content Planning',
    workflow_type: 'Planning',
    business_function: 'Marketing',
    quality_score: 5,
    goal_category: 'Video & Reels',
    user_goal: 'Create a complete 30-day short-form video content calendar',
    user_goal_ar: 'إنشاء تقويم محتوى فيديو قصير لمدة 30 يوماً كاملاً',
    outcome: 'A ready-to-execute 30-day content calendar with video concepts, hooks, posting times, and content mix strategy.',
    prompt_en: `You are a short-form content strategist who has managed accounts growing from 0 to 1M followers in under 12 months.

CONTEXT:
My niche: {niche}. Platform: {platform}. Target audience: {audience}. Brand/creator type: {creator_type}. Posting frequency: {frequency}/week. Business goal: {business_goal}. Current following: {current_following}.

YOUR TASK:
Build the complete 30-day content calendar:
1. Content mix strategy (educational/entertainment/promotional/personal ratio)
2. Day-by-day calendar with: Date | Content type | Hook concept | Format | Optimal post time
3. Hook bank: 20 proven hook formulas adapted to my niche
4. Trending sound strategy for the month
5. Engagement bait strategies (comments, saves, shares)
6. Story-based content series idea
7. Week 4 performance review questions

OUTPUT FORMAT:
Content Strategy Brief → Weekly content mix → 30-day calendar table → Hook bank (20 hooks) → Batch recording schedule (film 10 in one session) → Hashtag strategy.

CONSTRAINTS:
Content mix must balance growth (reach new people) and engagement (retain existing). Include both evergreen and timely content. Filming batch schedule must be realistic. Every video must have a clear reason to watch to the end.`,
    variables: ['niche', 'platform', 'audience', 'creator_type', 'frequency', 'business_goal', 'current_following'],
    primary_tool: 'ChatGPT',
    secondary_tools: ['Claude'],
    full_tool_stack: ['ChatGPT', 'Claude', 'CapCut AI'],
    use_cases: ['TikTok strategy', 'Reels planning', 'Content calendar'],
    tags: ['video', 'reels', 'tiktok', 'content calendar', 'social media']
  },

];

// Inject into PROMPTS_DB after it loads
if (typeof window !== 'undefined' && window.PROMPTS_DB) {
  window.PROMPTS_DB.push(...PREMIUM_PROMPTS_BATCH);
} else if (typeof PROMPTS_DB !== 'undefined') {
  PROMPTS_DB.push(...PREMIUM_PROMPTS_BATCH);
}

