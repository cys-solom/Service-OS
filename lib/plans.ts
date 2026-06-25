export type Plan = 'free' | 'pro' | 'team';

export interface PlanDetails {
  id: Plan;
  name: string;
  nameAr: string;
  priceEGP: number;
  priceLabel: string;
  color: string;
  gradient: string;
  limits: {
    savedPrompts: number | 'unlimited';
    labSessions: number | 'unlimited';
    toolTracking: number | 'unlimited';
    teamMembers: number;
    apiAccess: boolean;
  };
  features: string[];
}

export const PLANS: Record<Plan, PlanDetails> = {
  free: {
    id: 'free',
    name: 'Free',
    nameAr: 'مجاني',
    priceEGP: 0,
    priceLabel: 'مجاناً',
    color: '#9098be',
    gradient: 'linear-gradient(135deg, #3d4260, #1e2040)',
    limits: {
      savedPrompts: 10,
      labSessions: 0,
      toolTracking: 5,
      teamMembers: 1,
      apiAccess: false,
    },
    features: [
      '10 Prompts محفوظة',
      '5 أدوات في Tracker',
      'مكتبة الفيديوهات',
      'دليل الأدوات',
      'الـ Marketplace',
    ],
  },

  pro: {
    id: 'pro',
    name: 'Pro',
    nameAr: 'احترافي',
    priceEGP: 99,
    priceLabel: '99 جنيه / شهر',
    color: '#5DD62C',
    gradient: 'linear-gradient(150deg,#5DD62C,#4bbf22)',
    limits: {
      savedPrompts: 'unlimited',
      labSessions: 100,
      toolTracking: 'unlimited',
      teamMembers: 1,
      apiAccess: true,
    },
    features: [
      'Prompts غير محدودة',
      'Prompt Testing Lab',
      'AI Tool Tracker كامل',
      'شهادات Learning Paths',
      'أخبار AI يومية',
      'API Access',
      'دعم أولوية',
    ],
  },

  team: {
    id: 'team',
    name: 'Team',
    nameAr: 'فريق',
    priceEGP: 299,
    priceLabel: '299 جنيه / شهر',
    color: '#5DD62C',
    gradient: 'linear-gradient(150deg,#5DD62C,#4bbf22)',
    limits: {
      savedPrompts: 'unlimited',
      labSessions: 'unlimited',
      toolTracking: 'unlimited',
      teamMembers: 5,
      apiAccess: true,
    },
    features: [
      'كل مميزات Pro',
      'مساحة عمل مشتركة',
      'حتى 5 أعضاء',
      'Prompt Lab غير محدود',
      'Analytics للفريق',
      'Priority Support',
    ],
  },
};

/** Check if a limit is reached */
export function isLimitReached(
  plan: Plan,
  key: keyof PlanDetails['limits'],
  current: number
): boolean {
  const limit = PLANS[plan].limits[key];
  if (limit === 'unlimited') return false;
  if (typeof limit === 'boolean') return !limit;
  return current >= limit;
}

/** Get upgrade message */
export function getUpgradeMessage(plan: Plan, key: keyof PlanDetails['limits']): string {
  const msgs: Record<string, string> = {
    savedPrompts: 'وصلت للحد الأقصى من Prompts المحفوظة',
    labSessions: 'Prompt Testing Lab متاح للـ Pro فقط',
    apiAccess: 'API Access متاح للـ Pro فقط',
  };
  return msgs[key as string] ?? 'قم بالترقية للاستمرار';
}
