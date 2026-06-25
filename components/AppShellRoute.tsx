import { AppShell } from '@/components/AppShell';
import { DB_STATS, GOAL_CATEGORIES, JOB_ROLES, POPULAR_GOALS, PROMPTS_DB, TOOL_ICONS } from '@/data/stub';
import type { CurrentView } from '@/data/types';

interface AppShellRouteProps {
  initialView: CurrentView;
  children?: React.ReactNode;
}

export function AppShellRoute({ children }: AppShellRouteProps) {
  return (
    <AppShell
      db={PROMPTS_DB as unknown[]}
      stats={DB_STATS as Record<string, unknown>}
      categories={GOAL_CATEGORIES as Record<string, unknown>}
      jobRoles={JOB_ROLES as Record<string, unknown>}
      popularGoals={POPULAR_GOALS as unknown[]}
      toolIcons={TOOL_ICONS as Record<string, string>}
    >
      {children}
    </AppShell>
  );
}
