import { AppShell } from '@/components/AppShell';
import { DB_STATS, GOAL_CATEGORIES, JOB_ROLES, POPULAR_GOALS, TOOL_ICONS } from '@/data/stub';

/**
 * App layout — wraps all inner pages with Sidebar + Header.
 * Routes: /prompts, /workflows
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      db={[]}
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
