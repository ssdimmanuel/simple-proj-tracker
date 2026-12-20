import { supabase } from './supabase';
import {
  CustomerInteraction,
  InteractionSentiment,
  InteractionType,
  OnboardingStage,
  Project,
  ProjectPriority,
} from '../types';

function requireSupabase() {
  if (!supabase) {
    throw new Error(
      'Live DB not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your environment variables.'
    );
  }
  return supabase;
}

interface DbStageHistoryRow {
  id: string;
  project_id: string;
  stage: OnboardingStage;
  reached_at: string;
}

interface DbInteractionRow {
  id: string;
  project_id: string;
  interaction_date: string;
  type: InteractionType;
  contact_person: string;
  author: string;
  summary: string;
  next_action: string | null;
  follow_up_date: string | null;
  sentiment: InteractionSentiment;
}

interface DbProjectRow {
  id: string;
  name: string;
  company: string;
  contact_name: string;
  contact_email: string | null;
  contact_phone: string | null;
  owner: string;
  stage: OnboardingStage;
  priority: ProjectPriority;
  deal_value_inr: number | string | null;
  summary: string | null;
  target_acceptance_date: string | null;
  accepted_at: string | null;
  created_at: string;
  spt_project_stage_history?: DbStageHistoryRow[];
  spt_customer_interactions?: DbInteractionRow[];
}

function mapDbInteraction(row: DbInteractionRow): CustomerInteraction {
  return {
    id: row.id,
    date: row.interaction_date,
    type: row.type,
    contactPerson: row.contact_person,
    author: row.author,
    summary: row.summary,
    nextAction: row.next_action || undefined,
    followUpDate: row.follow_up_date || undefined,
    sentiment: row.sentiment,
  };
}

function mapDbProject(row: DbProjectRow): Project {
  const stageHistory: Partial<Record<OnboardingStage, string>> = {};
  for (const h of row.spt_project_stage_history || []) {
    stageHistory[h.stage] = h.reached_at;
  }

  const interactions = (row.spt_customer_interactions || [])
    .map(mapDbInteraction)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const parsedValue =
    row.deal_value_inr !== null && row.deal_value_inr !== undefined
      ? Number(row.deal_value_inr)
      : undefined;

  return {
    id: row.id,
    name: row.name,
    company: row.company,
    contactName: row.contact_name,
    contactEmail: row.contact_email || '',
    contactPhone: row.contact_phone || undefined,
    owner: row.owner,
    stage: row.stage,
    priority: row.priority,
    dealValue: Number.isNaN(parsedValue) ? undefined : parsedValue,
    summary: row.summary || '',
    createdAt: row.created_at,
    targetAcceptanceDate: row.target_acceptance_date || undefined,
    acceptedAt: row.accepted_at || undefined,
    stageHistory,
    interactions,
  };
}

export async function fetchProjects(): Promise<Project[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('spt_projects')
    .select(
      `
      *,
      spt_project_stage_history ( id, project_id, stage, reached_at ),
      spt_customer_interactions (
        id, project_id, interaction_date, type, contact_person, author,
        summary, next_action, follow_up_date, sentiment
      )
    `
    )
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return ((data || []) as DbProjectRow[]).map(mapDbProject);
}

export async function createProjectInDb(project: Project): Promise<Project> {
  const client = requireSupabase();
  const { data: inserted, error } = await client
    .from('spt_projects')
    .insert({
      name: project.name,
      company: project.company,
      contact_name: project.contactName,
      contact_email: project.contactEmail || null,
      contact_phone: project.contactPhone || null,
      owner: project.owner,
      stage: project.stage,
      priority: project.priority,
      deal_value_inr: project.dealValue ?? null,
      summary: project.summary || '',
      target_acceptance_date: project.targetAcceptanceDate || null,
      accepted_at: project.acceptedAt || null,
    })
    .select('*')
    .single();

  if (error || !inserted) {
    throw new Error(error?.message || 'Failed to create project');
  }

  const projectId = inserted.id as string;
  const now = inserted.created_at as string;

  const historyStages = Array.from(
    new Set<OnboardingStage>(['customer_contact', project.stage])
  );
  const { error: historyErr } = await client
    .from('spt_project_stage_history')
    .upsert(
      historyStages.map((stage) => ({
        project_id: projectId,
        stage,
        reached_at: now,
      })),
      { onConflict: 'project_id,stage' }
    );
  if (historyErr) throw new Error(historyErr.message);

  const createdInteractions: CustomerInteraction[] = [];
  for (const interaction of project.interactions) {
    const saved = await addInteractionInDb(projectId, interaction);
    createdInteractions.push(saved);
  }

  const stageHistory: Partial<Record<OnboardingStage, string>> = {};
  for (const s of historyStages) stageHistory[s] = now;

  return {
    ...mapDbProject(inserted as DbProjectRow),
    stageHistory,
    interactions: createdInteractions,
  };
}

export async function updateProjectStageInDb(
  projectId: string,
  newStage: OnboardingStage,
  existingAcceptedAt?: string
): Promise<{ acceptedAt?: string; reachedAt: string }> {
  const client = requireSupabase();
  const now = new Date().toISOString();
  const acceptedAt =
    newStage === 'customer_acceptance' ? existingAcceptedAt || now : null;

  const { error: projErr } = await client
    .from('spt_projects')
    .update({
      stage: newStage,
      accepted_at: acceptedAt,
    })
    .eq('id', projectId);

  if (projErr) throw new Error(projErr.message);

  const { error: histErr } = await client
    .from('spt_project_stage_history')
    .upsert(
      {
        project_id: projectId,
        stage: newStage,
        reached_at: now,
      },
      { onConflict: 'project_id,stage', ignoreDuplicates: true }
    );

  if (histErr) throw new Error(histErr.message);

  return {
    acceptedAt: acceptedAt || undefined,
    reachedAt: now,
  };
}

export async function updateProjectDetailsInDb(project: Project): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('spt_projects')
    .update({
      name: project.name,
      company: project.company,
      contact_name: project.contactName,
      contact_email: project.contactEmail || null,
      contact_phone: project.contactPhone || null,
      owner: project.owner,
      priority: project.priority,
      deal_value_inr: project.dealValue ?? null,
      summary: project.summary || '',
      target_acceptance_date: project.targetAcceptanceDate || null,
    })
    .eq('id', project.id);

  if (error) throw new Error(error.message);
}

export async function deleteProjectInDb(projectId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('spt_projects')
    .delete()
    .eq('id', projectId);

  if (error) throw new Error(error.message);
}

export async function addInteractionInDb(
  projectId: string,
  interaction: CustomerInteraction
): Promise<CustomerInteraction> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('spt_customer_interactions')
    .insert({
      project_id: projectId,
      interaction_date: interaction.date,
      type: interaction.type,
      contact_person: interaction.contactPerson,
      author: interaction.author,
      summary: interaction.summary,
      next_action: interaction.nextAction || null,
      follow_up_date: interaction.followUpDate || null,
      sentiment: interaction.sentiment,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to log customer interaction');
  }

  return mapDbInteraction(data as DbInteractionRow);
}

export async function deleteInteractionInDb(
  interactionId: string
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('spt_customer_interactions')
    .delete()
    .eq('id', interactionId);

  if (error) throw new Error(error.message);
}
