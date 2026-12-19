import React, { useMemo, useState } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  Building2,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import {
  ONBOARDING_STAGES,
  OnboardingStage,
  Project,
  ProjectPriority,
  STAGE_MAP,
} from '../types';
import {
  formatCurrency,
  formatDate,
  getNextStage,
  getPrevStage,
  getStageIndex,
} from '../utils';

interface PipelineViewProps {
  projects: Project[];
  initialStageFilter?: OnboardingStage | 'all';
  onSelectProject: (projectId: string) => void;
  onChangeStage: (projectId: string, stage: OnboardingStage) => void;
  onOpenNewProject: () => void;
}

export const PipelineView: React.FC<PipelineViewProps> = ({
  projects,
  initialStageFilter = 'all',
  onSelectProject,
  onChangeStage,
  onOpenNewProject,
}) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<OnboardingStage | 'all'>(
    initialStageFilter
  );
  const [priorityFilter, setPriorityFilter] = useState<ProjectPriority | 'all'>(
    'all'
  );
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<OnboardingStage | null>(
    null
  );

  // Sync external filter when jumping from dashboard
  React.useEffect(() => {
    setStageFilter(initialStageFilter);
    if (initialStageFilter !== 'all') {
      setViewMode('table');
    }
  }, [initialStageFilter]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (stageFilter !== 'all' && p.stage !== stageFilter) return false;
      if (priorityFilter !== 'all' && p.priority !== priorityFilter)
        return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.company.toLowerCase().includes(q) ||
        p.contactName.toLowerCase().includes(q) ||
        p.owner.toLowerCase().includes(q)
      );
    });
  }, [projects, search, stageFilter, priorityFilter]);

  const handleDrop = (stage: OnboardingStage) => {
    if (draggedId) {
      onChangeStage(draggedId, stage);
    }
    setDraggedId(null);
    setDragOverStage(null);
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="toolbar">
        <div className="toolbar-group">
          <div className="search-box">
            <Search size={15} />
            <input
              className="input"
              placeholder="Search project, company, contact..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            value={stageFilter}
            onChange={(e) =>
              setStageFilter(e.target.value as OnboardingStage | 'all')
            }
          >
            <option value="all">All Stages ({projects.length})</option>
            {ONBOARDING_STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as ProjectPriority | 'all')
            }
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>

        <div className="toolbar-group">
          <div className="segmented">
            <button
              className={viewMode === 'kanban' ? 'active' : ''}
              onClick={() => {
                setViewMode('kanban');
                setStageFilter('all');
              }}
            >
              <LayoutGrid size={14} /> Board
            </button>
            <button
              className={viewMode === 'table' ? 'active' : ''}
              onClick={() => setViewMode('table')}
            >
              <List size={14} /> List
            </button>
          </div>
          <button className="btn btn-primary" onClick={onOpenNewProject}>
            <Plus size={15} /> New Project
          </button>
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === 'kanban' ? (
        <div className="kanban-board">
          {ONBOARDING_STAGES.map((stage) => {
            const colProjects = filteredProjects.filter(
              (p) => p.stage === stage.id
            );
            return (
              <div
                key={stage.id}
                className={`kanban-col ${
                  dragOverStage === stage.id ? 'drag-over' : ''
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage.id);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={() => handleDrop(stage.id)}
              >
                <div className="kanban-col-header">
                  <div className="kanban-col-title">
                    <span
                      className="stage-dot"
                      style={{ background: stage.color }}
                    />
                    <span>{stage.label}</span>
                  </div>
                  <span className="kanban-count">{colProjects.length}</span>
                </div>

                {colProjects.length === 0 ? (
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-muted)',
                      textAlign: 'center',
                      padding: '24px 8px',
                      border: '1px dashed var(--border-strong)',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    Drop project here
                  </div>
                ) : (
                  colProjects.map((project) => {
                    const prev = getPrevStage(project.stage);
                    const next = getNextStage(project.stage);
                    return (
                      <div
                        key={project.id}
                        className="project-card"
                        draggable
                        onDragStart={() => setDraggedId(project.id)}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverStage(null);
                        }}
                        onClick={() => onSelectProject(project.id)}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 6,
                          }}
                        >
                          <span
                            className={`badge priority-${project.priority}`}
                          >
                            {project.priority}
                          </span>
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {formatCurrency(project.dealValue)}
                          </span>
                        </div>

                        <div className="project-card-title">{project.name}</div>

                        <div className="project-card-company">
                          <Building2 size={12} />
                          <span>
                            {project.company} · {project.contactName}
                          </span>
                        </div>

                        <div className="project-card-footer">
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                            title="Logged customer interactions"
                          >
                            <MessageSquare size={12} />
                            {project.interactions.length}
                          </span>

                          <div
                            className="stage-move-btns"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {prev && (
                              <button
                                className="btn btn-ghost btn-icon"
                                title={`Move back to ${STAGE_MAP[prev].label}`}
                                onClick={() => onChangeStage(project.id, prev)}
                              >
                                <ChevronLeft size={14} />
                              </button>
                            )}
                            {next && (
                              <button
                                className="btn btn-ghost btn-icon"
                                title={`Advance to ${STAGE_MAP[next].label}`}
                                onClick={() => onChangeStage(project.id, next)}
                              >
                                <ChevronRight size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Customer</th>
                  <th>Stage</th>
                  <th>Progress</th>
                  <th>Owner</th>
                  <th>Value</th>
                  <th>Interactions</th>
                  <th>Target Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="empty-state">
                      No projects match your current filters.
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map((project) => {
                    const stage = STAGE_MAP[project.stage];
                    const stepNum = getStageIndex(project.stage) + 1;
                    return (
                      <tr
                        key={project.id}
                        onClick={() => onSelectProject(project.id)}
                      >
                        <td>
                          <div style={{ fontWeight: 600 }}>{project.name}</div>
                          <span
                            className={`badge priority-${project.priority}`}
                            style={{ marginTop: 4 }}
                          >
                            {project.priority}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 500 }}>
                            {project.company}
                          </div>
                          <div
                            style={{
                              fontSize: 12,
                              color: 'var(--text-muted)',
                            }}
                          >
                            {project.contactName}
                          </div>
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              background: stage.bg,
                              color: stage.color,
                              borderColor: stage.border,
                            }}
                          >
                            <span
                              className="stage-dot"
                              style={{ background: stage.color }}
                            />
                            {stage.label}
                          </span>
                        </td>
                        <td>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              minWidth: 110,
                            }}
                          >
                            <div
                              className="funnel-bar-track"
                              style={{ flex: 1 }}
                            >
                              <div
                                className="funnel-bar-fill"
                                style={{
                                  width: `${Math.round(
                                    (stepNum / ONBOARDING_STAGES.length) * 100
                                  )}%`,
                                  background: stage.color,
                                }}
                              />
                            </div>
                            <span
                              style={{
                                fontSize: 12,
                                color: 'var(--text-muted)',
                              }}
                            >
                              {stepNum}/{ONBOARDING_STAGES.length}
                            </span>
                          </div>
                        </td>
                        <td>{project.owner}</td>
                        <td style={{ fontWeight: 600 }}>
                          {formatCurrency(project.dealValue)}
                        </td>
                        <td>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                            }}
                          >
                            <MessageSquare size={13} />
                            {project.interactions.length}
                          </span>
                        </td>
                        <td>
                          {project.stage === 'customer_acceptance'
                            ? formatDate(project.acceptedAt)
                            : formatDate(project.targetAcceptanceDate)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
