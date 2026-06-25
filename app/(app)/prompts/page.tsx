'use client';

import { AccessGate } from '@/components/auth/AccessGate';
import { LibraryClientWrapper } from '@/components/library/LibraryClientWrapper';
import { GOAL_CATEGORIES, JOB_ROLES, TOOL_ICONS } from '@/data/stub';

export default function PromptsRoute() {
  return (
    <AccessGate library="prompts">
      <LibraryClientWrapper
        categories={GOAL_CATEGORIES as Record<string, unknown>}
        jobRoles={JOB_ROLES as Record<string, unknown>}
        toolIcons={TOOL_ICONS as Record<string, string>}
      />
    </AccessGate>
  );
}
