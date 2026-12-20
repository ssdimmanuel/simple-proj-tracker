import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Kanban,
  MessageSquareText,
  Plus,
  Download,
  RefreshCw,
  Database,
  AlertCircle,
} from 'lucide-react';
import {
  CustomerInteraction,
  OnboardingStage,
  Project,
} from './types';
import {
  addInteractionInDb,
  createProjectInDb,
  deleteInteractionInDb,
  deleteProjectInDb,
  fetchProjects,
  updateProjectDetailsInDb,
  updateProjectStageInDb,
} from './lib/projectsApi';
import { isSupabaseConfigured } from './lib/supabase';
import { SEED_PROJECTS } from './data/seed';
import { DashboardView } from './components/DashboardView';
import { PipelineView } from './components/PipelineView';
import { InteractionsView } from './components/InteractionsView';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { NewProjectModal } from './components/NewProjectModal';

type ActiveTab = 'dashboard' | 'pipeline' | 'interactions';
type DbStatus = 'connecting' | 'connected' | 'error';

export function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [dbStatus, setDbStatus] = useState<DbStatus>('connecting');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [pipelineStageFilter, setPipelineStageFilter] = useState<
    OnboardingStage | 'all'
  >('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );
  const [showNewModal, setShowNewModal] = useState(false);

  const loadFromSupabase = useCallback(async (isInitial = false) => {
    if (!isSupabaseConfigured) {
      setProjects(SEED_PROJECTS);
      setDbStatus('error');
      setError(
        'Live DB not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your deployment environment variables. Running in local fallback mode.'
      );
      setLoading(false);
      setSyncing(false);
      return;
    }
    if (isInitial) setLoading(true);
    else setSyncing(true);
    setDbStatus('connecting');
    setError(null);
    try {
      const data = await fetchProjects();
      setProjects(data);
      setDbStatus('connected');
      setLastSyncedAt(new Date());
    } catch (err) {
      setDbStatus('error');
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load projects from Supabase.'
      );
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    loadFromSupabase(true);
  }, [loadFromSupabase]);

  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) || null;

  const onboardedCount = projects.filter(
    (p) => p.stage === 'customer_acceptance'
  ).length;

  const totalInteractions = projects.reduce(
    (sum, p) => sum + p.interactions.length,
    0
  );

  const handleCreateProject = async (project: Project) => {
    setError(null);
    try {
      const created = await createProjectInDb(project);
      setProjects((prev) => [created, ...prev]);
      setSelectedProjectId(created.id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to create project.'
      );
    }
  };

  const handleChangeStage = async (
    projectId: string,
    newStage: OnboardingStage
  ) => {
    const existing = projects.find((p) => p.id === projectId);
    if (!existing) return;

    const now = new Date().toISOString();
    const optimisticAcceptedAt =
      newStage === 'customer_acceptance'
        ? existing.acceptedAt || now
        : undefined;

    // Optimistic UI update
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              stage: newStage,
              acceptedAt: optimisticAcceptedAt,
              stageHistory: {
                ...p.stageHistory,
                [newStage]: p.stageHistory[newStage] || now,
              },
            }
          : p
      )
    );

    try {
      await updateProjectStageInDb(projectId, newStage, existing.acceptedAt);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update project stage.'
      );
      loadFromSupabase(false);
    }
  };

  const handleAddInteraction = async (
    projectId: string,
    interaction: CustomerInteraction
  ) => {
    setError(null);
    try {
      const saved = await addInteractionInDb(projectId, interaction);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? { ...p, interactions: [saved, ...p.interactions] }
            : p
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save interaction.'
      );
    }
  };

  const handleDeleteInteraction = async (
    projectId: string,
    interactionId: string
  ) => {
    setError(null);
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              interactions: p.interactions.filter(
                (i) => i.id !== interactionId
              ),
            }
          : p
      )
    );

    try {
      await deleteInteractionInDb(interactionId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete interaction.'
      );
      loadFromSupabase(false);
    }
  };

  const handleUpdateProject = async (updated: Project) => {
    setError(null);
    setProjects((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
    try {
      await updateProjectDetailsInDb(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update project details.'
      );
      loadFromSupabase(false);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    setError(null);
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    if (selectedProjectId === projectId) setSelectedProjectId(null);

    try {
      await deleteProjectInDb(projectId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete project.'
      );
      loadFromSupabase(false);
    }
  };

  const handleJumpToStage = (stage: OnboardingStage) => {
    setPipelineStageFilter(stage);
    setActiveTab('pipeline');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(projects, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cornerstone-onboarding-projects-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const headerMeta: Record<ActiveTab, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Onboarding Overview',
      subtitle: `${onboardedCount} of ${projects.length} projects accepted & onboarded`,
    },
    pipeline: {
      title: 'Onboarding Pipeline',
      subtitle:
        'Track every project from initial Customer Contact through Customer Acceptance',
    },
    interactions: {
      title: 'Customer Interaction Log',
      subtitle:
        'Day-to-day calls, meetings, emails, demos, and follow-ups across all projects',
    },
  };

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <img
            src="/logo1.jpeg"
            alt="Cornerstone Tech Advisory LLC"
            className="brand-logo"
          />
          <div>
            <div className="brand-title">Cornerstone Tech Advisory</div>
            <div className="brand-sub">Project Onboarding Tracker</div>
          </div>
        </div>

        <button
          className="btn btn-primary"
          style={{ width: '100%' }}
          onClick={() => setShowNewModal(true)}
        >
          <Plus size={15} /> New Project
        </button>

        <nav className="nav-list">
          <button
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={17} />
            <span>Overview</span>
            <span className="nav-badge">{onboardedCount}</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'pipeline' ? 'active' : ''}`}
            onClick={() => {
              setPipelineStageFilter('all');
              setActiveTab('pipeline');
            }}
          >
            <Kanban size={17} />
            <span>Pipeline</span>
            <span className="nav-badge">{projects.length}</span>
          </button>

          <button
            className={`nav-item ${
              activeTab === 'interactions' ? 'active' : ''
            }`}
            onClick={() => setActiveTab('interactions')}
          >
            <MessageSquareText size={17} />
            <span>Interactions</span>
            <span className="nav-badge">{totalInteractions}</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px 8px',
              fontSize: 11.5,
              color:
                dbStatus === 'connected'
                  ? '#059669'
                  : dbStatus === 'error'
                  ? '#dc2626'
                  : '#d97706',
              fontWeight: 600,
            }}
          >
            <Database size={13} />
            <span>
              {dbStatus === 'connected'
                ? 'Live DB Connected'
                : !isSupabaseConfigured
                ? 'Local Mode (No Live DB)'
                : dbStatus === 'error'
                ? 'DB Disconnected'
                : 'Connecting to DB...'}
            </span>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => loadFromSupabase(false)}
            disabled={syncing}
          >
            <RefreshCw size={14} />{' '}
            {syncing ? 'Syncing...' : 'Refresh from Supabase'}
          </button>
          <button
            className="btn btn-ghost btn-sm"
            style={{ justifyContent: 'flex-start' }}
            onClick={handleExportJson}
          >
            <Download size={14} /> Export Data (JSON)
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-area">
        <header className="topbar">
          <div>
            <h1 className="topbar-title">{headerMeta[activeTab].title}</h1>
            <p className="topbar-sub">{headerMeta[activeTab].subtitle}</p>
          </div>
          <div className="topbar-actions">
            <button
              type="button"
              className={`db-status-pill ${dbStatus}`}
              onClick={() => loadFromSupabase(false)}
              title={
                lastSyncedAt
                  ? `Connected to live Supabase DB · Last synced ${lastSyncedAt.toLocaleTimeString('en-IN')} (click to refresh)`
                  : 'Click to check live Supabase DB connection'
              }
            >
              <span className="db-status-dot" />
              <span>
                {dbStatus === 'connected'
                  ? 'Live DB · Supabase'
                  : !isSupabaseConfigured
                  ? 'Local Mode · No Live DB'
                  : dbStatus === 'error'
                  ? 'DB Disconnected · Retry'
                  : 'Connecting to DB...'}
              </span>
            </button>
            <button
              className="btn btn-primary"
              onClick={() => setShowNewModal(true)}
            >
              <Plus size={15} /> New Project
            </button>
          </div>
        </header>

        <main className="content">
          {error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 16px',
                marginBottom: 18,
                borderRadius: 'var(--radius-md)',
                background: 'var(--danger-soft)',
                color: '#b91c1c',
                fontSize: 13,
                border: '1px solid rgba(239, 68, 68, 0.25)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <AlertCircle size={16} /> {error}
              </span>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => loadFromSupabase(false)}
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="card">
              <div className="empty-state">
                Loading projects from Supabase...
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  projects={projects}
                  onSelectProject={setSelectedProjectId}
                  onJumpToStage={handleJumpToStage}
                />
              )}

              {activeTab === 'pipeline' && (
                <PipelineView
                  projects={projects}
                  initialStageFilter={pipelineStageFilter}
                  onSelectProject={setSelectedProjectId}
                  onChangeStage={handleChangeStage}
                  onOpenNewProject={() => setShowNewModal(true)}
                />
              )}

              {activeTab === 'interactions' && (
                <InteractionsView
                  projects={projects}
                  onAddInteraction={handleAddInteraction}
                  onSelectProject={setSelectedProjectId}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProjectId(null)}
          onChangeStage={handleChangeStage}
          onAddInteraction={handleAddInteraction}
          onDeleteInteraction={handleDeleteInteraction}
          onUpdateProject={handleUpdateProject}
          onDeleteProject={handleDeleteProject}
        />
      )}

      {showNewModal && (
        <NewProjectModal
          onClose={() => setShowNewModal(false)}
          onCreate={handleCreateProject}
        />
      )}
    </div>
  );
}

export default App;
