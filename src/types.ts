export type OnboardingStage =
  | 'customer_contact'
  | 'discovery'
  | 'proposal'
  | 'kickoff'
  | 'delivery'
  | 'customer_acceptance';

export interface StageDefinition {
  id: OnboardingStage;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
  bg: string;
  border: string;
}

export const ONBOARDING_STAGES: StageDefinition[] = [
  {
    id: 'customer_contact',
    label: 'Customer Contact',
    shortLabel: 'Contact',
    description: 'Initial inquiry, intro call & lead qualification',
    color: '#6366f1',
    bg: 'rgba(99, 102, 241, 0.1)',
    border: 'rgba(99, 102, 241, 0.25)',
  },
  {
    id: 'discovery',
    label: 'Discovery & Scoping',
    shortLabel: 'Discovery',
    description: 'Requirements gathering, workflows & technical fit',
    color: '#0ea5e9',
    bg: 'rgba(14, 165, 233, 0.1)',
    border: 'rgba(14, 165, 233, 0.25)',
  },
  {
    id: 'proposal',
    label: 'Proposal & Pricing',
    shortLabel: 'Proposal',
    description: 'SOW, milestones, pricing & commercial review',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.1)',
    border: 'rgba(245, 158, 11, 0.25)',
  },
  {
    id: 'kickoff',
    label: 'Contract & Kickoff',
    shortLabel: 'Kickoff',
    description: 'Agreement signed, team assigned & kickoff call',
    color: '#8b5cf6',
    bg: 'rgba(139, 92, 246, 0.1)',
    border: 'rgba(139, 92, 246, 0.25)',
  },
  {
    id: 'delivery',
    label: 'Delivery & Review',
    shortLabel: 'Delivery',
    description: 'Active setup, integration, UAT & feedback rounds',
    color: '#ec4899',
    bg: 'rgba(236, 72, 153, 0.1)',
    border: 'rgba(236, 72, 153, 0.25)',
  },
  {
    id: 'customer_acceptance',
    label: 'Customer Acceptance',
    shortLabel: 'Accepted',
    description: 'Final sign-off — project officially onboarded',
    color: '#10b981',
    bg: 'rgba(16, 185, 129, 0.12)',
    border: 'rgba(16, 185, 129, 0.3)',
  },
];

export const STAGE_MAP: Record<OnboardingStage, StageDefinition> =
  ONBOARDING_STAGES.reduce((acc, stage) => {
    acc[stage.id] = stage;
    return acc;
  }, {} as Record<OnboardingStage, StageDefinition>);

export type InteractionType =
  | 'call'
  | 'email'
  | 'meeting'
  | 'demo'
  | 'chat'
  | 'milestone';

export type InteractionSentiment = 'positive' | 'neutral' | 'attention';

export interface CustomerInteraction {
  id: string;
  date: string; // ISO string
  type: InteractionType;
  contactPerson: string;
  author: string;
  summary: string;
  nextAction?: string;
  followUpDate?: string;
  sentiment: InteractionSentiment;
}

export type ProjectPriority = 'high' | 'medium' | 'low';

export interface Project {
  id: string;
  name: string;
  company: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  owner: string;
  stage: OnboardingStage;
  priority: ProjectPriority;
  dealValue?: number;
  summary: string;
  createdAt: string;
  targetAcceptanceDate?: string;
  acceptedAt?: string;
  stageHistory: Partial<Record<OnboardingStage, string>>;
  interactions: CustomerInteraction[];
}
