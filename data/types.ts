// TypeScript interfaces for the Service Hub data model

export interface Prompt {
  id: string;
  goal_category: string;
  user_goal: string;
  outcome: string;
  title_en: string;
  title_ar: string;
  domain: string;
  subdomain?: string;
  workflow_type?: string;
  quality_score: number;
  prompt_en: string;
  explanation_ar?: string;
  variables?: string[];
  primary_tool?: string;
  secondary_tools?: string[];
  full_tool_stack?: string[];
  tool_stack_explanation?: string;
  use_cases?: string[];
  tags?: string[];
  job_role?: string;
  business_function?: string;
  // ── Enriched taxonomy fields ───────────────────────────────
  goal?: string;
  use_case?: string;
  industry?: string;
  output_type?: string;
  user_type?: string;
  prompt_pack?: string;
  best_for?: string[];
  difficulty_level?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  time_saved_min?: number;
  time_saved_label?: string;
  practical_value_score?: number;
  popularity_score?: number;
  beginner_friendly?: boolean;
  trending?: boolean;
  most_popular?: boolean;
  // ── Relationship system ───────────────────────────────────
  related_prompts?: string[];
  related_workflows?: string[];
  suggested_next_prompts?: string[];
  recommended_templates?: string[];
  recommended_tools?: string[];
  learning_resources?: string[];
  source?: string;
}

export interface GoalCategory {
  icon: string;
  color: string;
  description: string;
  goals: string[];
}

export interface JobRole {
  icon: string;
  label: string;
  label_ar: string;
}

export interface PopularGoal {
  label: string;
  query: string;
  emoji: string;
}

export interface DbStats {
  total_prompts: number;
  total_tools: number;
  languages: number;
  last_updated: string;
}

export interface FilterState {
  query: string;
  goalCategory: string;
  jobRole: string;
  tool: string;
  industry: string;
  useCase: string;
  outputType: string;
  userType: string;
  promptPack: string;
  workflowType: string;
  bestFor: string;
  difficulty: string;
  timeSaved: string;
  beginnerFriendly: string;
  trending: string;
  mostPopular: string;
  qualityScore: string;
  sortBy: string;
}

export type PromptsSubView = 'overview' | 'browse' | 'build' | 'guide' | 'saved';
export type ViewMode = 'grid' | 'list';
export type CurrentView = 'dashboard' | 'library' | 'workflows' | 'admin' | 'tools';

export type WorkflowStepStatus = 'pending' | 'active' | 'done' | 'skipped';

export interface WorkflowStep {
  id: string;
  title: string;
  promptId?: string;
  instructions?: string;
  status?: WorkflowStepStatus;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  category?: string;
  source?: 'template' | 'custom' | 'library';
  steps: WorkflowStep[];
  createdAt: string;
  updatedAt?: string;
}

export interface WorkflowRun {
  id: string;
  workflowId: string;
  workflowName: string;
  completedStepIds: string[];
  skippedStepIds: string[];
  activeStepId?: string;
  createdAt: string;
  updatedAt: string;
}
