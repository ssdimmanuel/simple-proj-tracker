-- ============================================================================
-- Cornerstone Tech Advisory LLC — Simple Project Tracker (SPT)
-- PostgreSQL / Supabase DDL Schema
-- ============================================================================

-- 1. Enum types
CREATE TYPE spt_onboarding_stage AS ENUM (
  'customer_contact',
  'discovery',
  'proposal',
  'kickoff',
  'delivery',
  'customer_acceptance'
);

CREATE TYPE spt_project_priority AS ENUM (
  'high',
  'medium',
  'low'
);

CREATE TYPE spt_interaction_type AS ENUM (
  'call',
  'email',
  'meeting',
  'demo',
  'chat',
  'milestone'
);

CREATE TYPE spt_interaction_sentiment AS ENUM (
  'positive',
  'neutral',
  'attention'
);

-- 2. Projects table
CREATE TABLE spt_projects (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                   VARCHAR(200) NOT NULL,
  company                VARCHAR(200) NOT NULL,
  contact_name           VARCHAR(150) NOT NULL,
  contact_email          VARCHAR(255),
  contact_phone          VARCHAR(30),
  owner                  VARCHAR(150) NOT NULL,
  stage                  spt_onboarding_stage NOT NULL DEFAULT 'customer_contact',
  priority               spt_project_priority NOT NULL DEFAULT 'medium',
  deal_value_inr         NUMERIC(14, 2) CHECK (deal_value_inr IS NULL OR deal_value_inr >= 0),
  summary                TEXT DEFAULT '',
  target_acceptance_date DATE,
  accepted_at            TIMESTAMPTZ,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Project Stage History table (tracks when each stage was reached)
CREATE TABLE spt_project_stage_history (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES spt_projects(id) ON DELETE CASCADE,
  stage      spt_onboarding_stage NOT NULL,
  reached_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_spt_project_stage UNIQUE (project_id, stage)
);

-- 4. Customer Interactions table (day-to-day customer touchpoints)
CREATE TABLE spt_customer_interactions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id       UUID NOT NULL REFERENCES spt_projects(id) ON DELETE CASCADE,
  interaction_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  type             spt_interaction_type NOT NULL DEFAULT 'call',
  contact_person   VARCHAR(150) NOT NULL,
  author           VARCHAR(150) NOT NULL,
  summary          TEXT NOT NULL,
  next_action      TEXT,
  follow_up_date   DATE,
  sentiment        spt_interaction_sentiment NOT NULL DEFAULT 'neutral',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Indexes for dashboard KPIs, pipeline filtering, and timelines
CREATE INDEX idx_spt_projects_stage ON spt_projects(stage);
CREATE INDEX idx_spt_projects_owner ON spt_projects(owner);
CREATE INDEX idx_spt_projects_accepted_at ON spt_projects(accepted_at) WHERE accepted_at IS NOT NULL;
CREATE INDEX idx_spt_stage_history_project ON spt_project_stage_history(project_id);
CREATE INDEX idx_spt_interactions_project_date ON spt_customer_interactions(project_id, interaction_date DESC);
CREATE INDEX idx_spt_interactions_follow_up ON spt_customer_interactions(follow_up_date) WHERE follow_up_date IS NOT NULL;
CREATE INDEX idx_spt_interactions_sentiment ON spt_customer_interactions(sentiment);

-- 6. Auto-update updated_at timestamp on spt_projects
CREATE OR REPLACE FUNCTION spt_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_spt_projects_updated_at
BEFORE UPDATE ON spt_projects
FOR EACH ROW
EXECUTE FUNCTION spt_set_updated_at();

-- 7. Enable Row-Level Security (RLS) on exposed public tables
ALTER TABLE spt_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE spt_project_stage_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE spt_customer_interactions ENABLE ROW LEVEL SECURITY;
