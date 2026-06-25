'use client';

import type { Prompt, Workflow, WorkflowRun, WorkflowStep } from '@/data/types';

export const WORKFLOW_STORAGE_KEY = 'servicehub.workflows.v2';
export const RUNS_STORAGE_KEY = 'servicehub.workflowRuns.v2';
export const WORKFLOW_STORAGE_EVENT = 'servicehub.workflowStorageChanged';

const now = () => new Date().toISOString();

const createId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const safeParse = <T,>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

export function normalizeWorkflow(workflow: Workflow): Workflow {
  const steps = workflow.steps.map((step, index) => ({
    ...step,
    status: step.status ?? (index === 0 ? 'active' : 'pending'),
  }));

  return {
    ...workflow,
    source: workflow.source ?? 'custom',
    steps,
    updatedAt: workflow.updatedAt ?? workflow.createdAt ?? now(),
  };
}

export function loadWorkflows(): Workflow[] {
  if (typeof window === 'undefined') return [];
  return safeParse<Workflow[]>(window.localStorage.getItem(WORKFLOW_STORAGE_KEY), []).map(normalizeWorkflow);
}

export function saveWorkflows(workflows: Workflow[], notify = true) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(WORKFLOW_STORAGE_KEY, JSON.stringify(workflows));
  if (notify) window.dispatchEvent(new CustomEvent(WORKFLOW_STORAGE_EVENT));
}

export function loadWorkflowRuns(): WorkflowRun[] {
  if (typeof window === 'undefined') return [];
  return safeParse<WorkflowRun[]>(window.localStorage.getItem(RUNS_STORAGE_KEY), []);
}

export function saveWorkflowRuns(runs: WorkflowRun[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(RUNS_STORAGE_KEY, JSON.stringify(runs));
}

export function createPromptStep(prompt: Prompt, index: number): WorkflowStep {
  return {
    id: createId(`step-${index + 1}`),
    title: prompt.title_en || `Prompt ${index + 1}`,
    promptId: prompt.id,
    instructions: '',
    status: index === 0 ? 'active' : 'pending',
  };
}

export function addPromptToWorkflow(prompt: Prompt): 'added' | 'exists' {
  const workflows = loadWorkflows();
  const targetName = 'Prompt Collection';
  const existingIndex = workflows.findIndex((workflow) => workflow.name === targetName);
  const target = workflows[existingIndex];

  if (target?.steps.some((step) => step.promptId === prompt.id)) {
    return 'exists';
  }

  if (target) {
    const updated: Workflow = normalizeWorkflow({
      ...target,
      category: target.category || prompt.goal_category,
      steps: [...target.steps, createPromptStep(prompt, target.steps.length)],
      updatedAt: now(),
    });
    const next = workflows.map((workflow, index) => (index === existingIndex ? updated : workflow));
    saveWorkflows(next);
    return 'added';
  }

  const workflow: Workflow = normalizeWorkflow({
    id: createId('wf'),
    name: targetName,
    description: 'Prompts added from the AI Prompt Library.',
    category: prompt.goal_category,
    source: 'library',
    steps: [createPromptStep(prompt, 0)],
    createdAt: now(),
    updatedAt: now(),
  });

  saveWorkflows([workflow, ...workflows]);
  return 'added';
}
