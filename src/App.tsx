import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Kanban,
  MessageSquareText,
  Plus,
  Download,
  RotateCcw,
} from 'lucide-react';
import {
  CustomerInteraction,
  OnboardingStage,
  Project,
} from './types';
import { SEED_PROJECTS } from './data/seed';
import { DashboardView } from './components/DashboardView';
import { PipelineView } from './components/PipelineView';
import { InteractionsView } from './components/InteractionsView';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { NewProjectModal } from './components/NewProjectModal';

const DATA_VERSION = 4;
const STORAGE_KEY = `onboardflow_projects_in_v${DATA_VERSION}`;

type ActiveTab = 'dashboard' | 'pipeline' | 'interactions';

function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_PROJECTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return SEED_PROJECTS;
  } catch {
    return SEED_PROJECTS;
  }
}

export function App() {
  const [dataVersion, setDataVersion] = useState<number>(DATA_VERSION);
  const [projects, setProjects] = useState<Project[]>(loadProjects);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [pipelineStageFilter, setPipelineStageFilter] = useState<
    OnboardingStage | 'all'
  >('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );
  const [showNewModal, setShowNewModal] = useState(false);

  // Sync automatically if seed data version changes during Vite HMR
  useEffect(() => {
    if (dataVersion !== DATA_VERSION) {
      const fresh = loadProjects();
      setProjects(fresh);
      setDataVersion(DATA_VERSION);
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // ignore storage quota errors
    }
  }, [projects, dataVersion]);

  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) || null;

  const onboardedCount = projects.filter(
    (p) => p.stage === 'customer_acceptance'
  ).length;

  const totalInteractions = projects.reduce(
    (sum, p) => sum + p.interactions.length,
    0
  );

  const handleCreateProject = (project: Project) => {
    setProjects((prev) => [project, ...prev]);
    setSelectedProjectId(project.id);
  };

  const handleChangeStage = (projectId: string, newStage: OnboardingStage) => {
    const now = new Date().toISOString();
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const stageHistory = {
          ...p.stageHistory,
          [newStage]: p.stageHistory[newStage] || now,
        };
        return {
          ...p,
          stage: newStage,
          stageHistory,
          acceptedAt:
            newStage === 'customer_acceptance'
              ? p.acceptedAt || now
              : undefined,
        };
      })
    );
  };

  const handleAddInteraction = (
    projectId: string,
    interaction: CustomerInteraction
  ) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, interactions: [interaction, ...p.interactions] }
          : p
      )
    );
  };

  const handleDeleteInteraction = (
    projectId: string,
    interactionId: string
  ) => {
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
  };

  const handleUpdateProject = (updated: Project) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    if (selectedProjectId === projectId) setSelectedProjectId(null);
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

  const handleResetDemo = () => {
    if (
      window.confirm(
        'Reset all projects and interaction logs back to the sample startup data?'
      )
    ) {
      setProjects(SEED_PROJECTS);
      setSelectedProjectId(null);
    }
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
          <button
            className="btn btn-ghost btn-sm"
            style={{ justifyContent: 'flex-start' }}
            onClick={handleExportJson}
          >
            <Download size={14} /> Export Data (JSON)
          </button>
          <button
            className="btn btn-ghost btn-sm"
            style={{ justifyContent: 'flex-start' }}
            onClick={handleResetDemo}
          >
            <RotateCcw size={14} /> Reset Demo Data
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
          <button
            className="btn btn-primary"
            onClick={() => setShowNewModal(true)}
          >
            <Plus size={15} /> New Project
          </button>
        </header>

        <main className="content">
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
