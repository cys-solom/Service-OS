import type { Workflow } from './types';

export const WORKFLOW_TEMPLATES: Workflow[] = [
  {
    id: 'template-content-engine',
    name: 'Content Engine',
    description: 'Plan, script, package, and repurpose a full content cycle.',
    category: 'Content Creation',
    source: 'template',
    createdAt: '2026-05-25T00:00:00.000Z',
    steps: [
      { id: 'content-goal', title: 'Define the audience and content goal', instructions: 'Describe the audience, offer, platform, and outcome for this content cycle.' },
      { id: 'content-ideas', title: 'Generate angles and hooks', instructions: 'Create 10 strong content angles, each with a hook and promise.' },
      { id: 'content-script', title: 'Write the core script or post', instructions: 'Turn the best angle into a complete script or post with clear structure.' },
      { id: 'content-repurpose', title: 'Repurpose into variants', instructions: 'Create short-form, carousel, newsletter, and caption variants from the core asset.' },
    ],
  },
  {
    id: 'template-launch-campaign',
    name: 'Launch Campaign',
    description: 'Move from offer clarity to launch assets and follow-up copy.',
    category: 'Marketing',
    source: 'template',
    createdAt: '2026-05-25T00:00:00.000Z',
    steps: [
      { id: 'launch-offer', title: 'Clarify the offer', instructions: 'Define the offer, target user, pain points, outcomes, proof, and objections.' },
      { id: 'launch-positioning', title: 'Create positioning and messaging', instructions: 'Write the campaign positioning, headline ideas, and key proof points.' },
      { id: 'launch-assets', title: 'Build launch assets', instructions: 'Draft landing page copy, social posts, ad hooks, and email announcements.' },
      { id: 'launch-followup', title: 'Write follow-up sequence', instructions: 'Create a follow-up sequence for warm leads and non-buyers.' },
    ],
  },
  {
    id: 'template-client-proposal',
    name: 'Client Proposal System',
    description: 'Qualify the client, shape the solution, and produce a proposal.',
    category: 'Sales',
    source: 'template',
    createdAt: '2026-05-25T00:00:00.000Z',
    steps: [
      { id: 'proposal-brief', title: 'Summarize the client brief', instructions: 'Convert the raw client notes into goals, constraints, risks, and decision criteria.' },
      { id: 'proposal-scope', title: 'Build the scope', instructions: 'Create a scoped solution with deliverables, timeline, assumptions, and exclusions.' },
      { id: 'proposal-copy', title: 'Draft the proposal', instructions: 'Write a persuasive proposal with executive summary, plan, value, proof, and next steps.' },
      { id: 'proposal-followup', title: 'Create the follow-up message', instructions: 'Write a concise follow-up email that reinforces value and asks for a decision.' },
    ],
  },
];
