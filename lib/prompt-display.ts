import type { Prompt } from '@/data/types';
import { localizePromptOutcome, localizePromptTitle, localizeValue } from '@/lib/localize';

export interface PromptDisplay {
  title: string;
  direction: 'ltr' | 'rtl';
  resultLabel: string;
  resultValue: string;
  usageLabel: string;
  usageValue: string;
  shouldShowArabicExplanation: boolean;
  promptText: string;
}

const hasReadableArabic = (value?: string) => Boolean(value && /[\u0600-\u06FF]/.test(value));

export function getPromptDisplay(prompt: Prompt, locale: string): PromptDisplay {
  const isArabic = locale === 'ar';
  const resultValue = isArabic
    ? localizePromptOutcome(prompt, locale) || 'نتيجة عملية قابلة للاستخدام مباشرة'
    : prompt.outcome || prompt.output_type || 'A practical result you can use immediately';
  const rawUsage = isArabic
    ? localizeValue(prompt.user_goal, locale) ||
      localizeValue(prompt.goal, locale) ||
      localizeValue(prompt.use_case, locale) ||
      localizeValue(prompt.goal_category, locale) ||
      'تنفيذ المهمة المطلوبة بجودة أعلى'
    : prompt.use_case || prompt.user_goal || prompt.goal || prompt.goal_category || 'complete this task with better quality';

  return {
    title: localizePromptTitle(prompt, locale),
    direction: isArabic ? 'rtl' : 'ltr',
    resultLabel: isArabic ? 'النتيجة' : 'Result',
    resultValue,
    usageLabel: isArabic ? 'الاستخدام' : 'Usage',
    usageValue: isArabic
      ? `استخدم هذا البرومبت عندما تريد ${rawUsage}`
      : `Use this prompt when you want to ${rawUsage}`,
    shouldShowArabicExplanation: isArabic && hasReadableArabic(prompt.explanation_ar),
    promptText: prompt.prompt_en,
  };
}
