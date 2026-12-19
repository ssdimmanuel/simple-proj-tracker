import { ONBOARDING_STAGES, OnboardingStage, Project } from './types';

export function getStageIndex(stage: OnboardingStage): number {
  return ONBOARDING_STAGES.findIndex((s) => s.id === stage);
}

export function getNextStage(stage: OnboardingStage): OnboardingStage | null {
  const idx = getStageIndex(stage);
  if (idx === -1 || idx >= ONBOARDING_STAGES.length - 1) return null;
  return ONBOARDING_STAGES[idx + 1].id;
}

export function getPrevStage(stage: OnboardingStage): OnboardingStage | null {
  const idx = getStageIndex(stage);
  if (idx <= 0) return null;
  return ONBOARDING_STAGES[idx - 1].id;
}

export function formatCurrency(value?: number): string {
  if (value === undefined || value === null || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function daysBetween(startIso: string, endIso: string): number {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
}

export function getAverageDaysToAcceptance(projects: Project[]): number | null {
  const accepted = projects.filter(
    (p) => p.stage === 'customer_acceptance' && p.acceptedAt
  );
  if (accepted.length === 0) return null;
  const totalDays = accepted.reduce(
    (sum, p) => sum + daysBetween(p.createdAt, p.acceptedAt!),
    0
  );
  return Math.round(totalDays / accepted.length);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function toLocalDateTimeInput(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
