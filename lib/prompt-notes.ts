import type { Prompt } from '@/data/types';
import { getPromptDisplay } from '@/lib/prompt-display';

export interface PromptArabicNote {
  resultLabel: string;
  usageLabel: string;
  result: string;
  usageText: string;
}

export function getPromptNoteParts(prompt: Prompt, locale: string): PromptArabicNote {
  const display = getPromptDisplay(prompt, locale);

  return {
    resultLabel: display.resultLabel,
    usageLabel: display.usageLabel,
    result: display.resultValue,
    usageText: display.usageValue,
  };
}

export function getArabicPromptNoteParts(prompt: Prompt): PromptArabicNote {
  return getPromptNoteParts(prompt, 'ar');
}

export function getArabicPromptNote(prompt: Prompt): string {
  const { result, usageText } = getPromptNoteParts(prompt, 'ar');

  return `النتيجة: ${result}. الاستخدام: ${usageText}.`;
}
