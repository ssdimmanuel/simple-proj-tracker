import React from 'react';
import {
  CheckCircle2,
  Layers,
  Clock,
  MessageSquareText,
  ArrowRight,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import {
  ONBOARDING_STAGES,
  OnboardingStage,
  Project,
  STAGE_MAP,
} from '../types';
import {
  daysBetween,
  formatCurrency,
  formatDate,
  formatDateTime,
  getAverageDaysToAcceptance,
} from '../utils';
import { InteractionTypeBadge, SentimentBadge } from './InteractionBadge';

interface DashboardViewProps {
  projects: Project[];
  onSelectProject: (projectId: string) => void;
  onJumpToStage: (stage: OnboardingStage) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  projects,
  onSelectProject,
  onJumpToStage,
}) => {
  const onboardedProjects = projects.filter(
    (p) => p.stage === 'customer_acceptance'
  );
  const activeProjects = projects.filter(
    (p) => p.stage !== 'customer_acceptance'
  );
  const totalCount = projects.length;
  const onboardedCount = onboardedProjects.length;
  const conversionRate =
    totalCount > 0 ? Math.round((onboardedCount / totalCount) * 100) : 0;

  const onboardedValue = onboardedProjects.reduce(
    (sum, p) => sum + (p.dealValue || 0),
    0
  );
  const activeValue = activeProjects.reduce(
    (sum, p) => sum + (p.dealValue || 0),
    0
  );
  const avgDays = getAverageDaysToAcceptance(projects);

  const allInteractions = projects
    .flatMap((p) =>
      p.interactions.map((i) => ({
        ...i,
        projectId: p.id,
        projectName: p.name,
        company: p.company,
        stage: p.stage,
      }))
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const attentionCount = allInteractions.filter(
    (i) => i.sentiment === 'attention'
  ).length;

  const upcomingFollowUps = allInteractions
    .filter((i) => i.nextAction && i.stage !== 'customer_acceptance')
    .slice(0, 5);

  const maxStageCount = Math.max(
    1,
    ...ONBOARDING_STAGES.map(
      (s) => projects.filter((p) => p.stage === s.id).length
    )
  );

  return (
    <div>
      {/* KPI Strip */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Projects Onboarded</span>
            <div
              className="kpi-icon"
              style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981' }}
            >
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="kpi-value">{onboardedCount}</div>
          <div className="kpi-meta">
            {conversionRate}% of {totalCount} total projects ·{' '}
            {formatCurrency(onboardedValue)} accepted
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Active in Pipeline</span>
            <div
              className="kpi-icon"
              style={{ background: 'rgba(79, 70, 229, 0.12)', color: '#4f46e5' }}
            >
              <Layers size={18} />
            </div>
          </div>
          <div className="kpi-value">{activeProjects.length}</div>
          <div className="kpi-meta">
            {formatCurrency(activeValue)} in progress across stages
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Avg. Time to Acceptance</span>
            <div
              className="kpi-icon"
              style={{ background: 'rgba(14, 165, 233, 0.12)', color: '#0ea5e9' }}
            >
              <Clock size={18} />
            </div>
          </div>
          <div className="kpi-value">{avgDays ? `${avgDays}d` : '—'}</div>
          <div className="kpi-meta">
            From Customer Contact to Customer Acceptance
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Interactions Logged</span>
            <div
              className="kpi-icon"
              style={{ background: 'rgba(245, 158, 11, 0.14)', color: '#d97706' }}
            >
              <MessageSquareText size={18} />
            </div>
          </div>
          <div className="kpi-value">{allInteractions.length}</div>
          <div className="kpi-meta">
            {attentionCount > 0
              ? `${attentionCount} flagged as Action Needed`
              : 'All customer touchpoints healthy'}
          </div>
        </div>
      </div>

      {/* Funnel + Follow-ups */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Onboarding Stage Breakdown</h2>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Click a stage to inspect
            </span>
          </div>
          <div className="card-body">
            <div className="funnel-list">
              {ONBOARDING_STAGES.map((stage) => {
                const stageProjects = projects.filter(
                  (p) => p.stage === stage.id
                );
                const count = stageProjects.length;
                const value = stageProjects.reduce(
                  (s, p) => s + (p.dealValue || 0),
                  0
                );
                const pct = Math.round((count / maxStageCount) * 100);
                return (
                  <div
                    key={stage.id}
                    className="funnel-row"
                    onClick={() => onJumpToStage(stage.id)}
                  >
                    <div className="funnel-row-head">
                      <span className="funnel-stage-name">
                        <span
                          className="stage-dot"
                          style={{ background: stage.color }}
                        />
                        {stage.label}
                      </span>
                      <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        <strong>{count}</strong>{' '}
                        {count === 1 ? 'project' : 'projects'} ·{' '}
                        {formatCurrency(value)}
                      </span>
                    </div>
                    <div className="funnel-bar-track">
                      <div
                        className="funnel-bar-fill"
                        style={{
                          width: `${count === 0 ? 0 : Math.max(8, pct)}%`,
                          background: stage.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Next Actions & Follow-Ups</h2>
            <span className="badge priority-medium">
              <AlertCircle size={12} /> {upcomingFollowUps.length} open
            </span>
          </div>
          <div className="card-body">
            {upcomingFollowUps.length === 0 ? (
              <div className="empty-state">
                No open follow-up actions on active projects.
              </div>
            ) : (
              <div className="timeline">
                {upcomingFollowUps.map((item) => (
                  <div
                    key={item.id}
                    className="timeline-item"
                    style={{ cursor: 'pointer' }}
                    onClick={() => onSelectProject(item.projectId)}
                  >
                    <div className="timeline-item-head">
                      <strong style={{ fontSize: 13 }}>
                        {item.projectName}
                      </strong>
                      <SentimentBadge sentiment={item.sentiment} />
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {item.company} · {STAGE_MAP[item.stage].label}
                    </div>
                    <div className="timeline-next">
                      <span>{item.nextAction}</span>
                      {item.followUpDate && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontWeight: 600,
                          }}
                        >
                          <Calendar size={12} />
                          {formatDate(item.followUpDate)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom row: Onboarded Projects + Recent Interactions */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Onboarded Projects (Accepted)</h2>
            <span
              className="badge"
              style={{
                background: 'var(--success-soft)',
                color: '#047857',
              }}
            >
              {onboardedCount} Accepted
            </span>
          </div>
          <div className="card-body">
            {onboardedProjects.length === 0 ? (
              <div className="empty-state">
                No projects have reached Customer Acceptance yet.
              </div>
            ) : (
              <div className="timeline">
                {onboardedProjects.map((p) => (
                  <div
                    key={p.id}
                    className="timeline-item"
                    style={{ cursor: 'pointer' }}
                    onClick={() => onSelectProject(p.id)}
                  >
                    <div className="timeline-item-head">
                      <div>
                        <strong style={{ fontSize: 13.5 }}>{p.name}</strong>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {p.company} · Contact: {p.contactName}
                        </div>
                      </div>
                      <span style={{ fontWeight: 700, fontSize: 13 }}>
                        {formatCurrency(p.dealValue)}
                      </span>
                    </div>
                    <div className="timeline-meta">
                      <span>Accepted {formatDate(p.acceptedAt)}</span>
                      <span>·</span>
                      <span>
                        {p.acceptedAt
                          ? `${daysBetween(p.createdAt, p.acceptedAt)} days total`
                          : 'Completed'}
                      </span>
                      <span>·</span>
                      <span>{p.interactions.length} interactions logged</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Customer Interactions</h2>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Latest touchpoints
            </span>
          </div>
          <div className="card-body">
            {allInteractions.length === 0 ? (
              <div className="empty-state">No interactions logged yet.</div>
            ) : (
              <div className="timeline">
                {allInteractions.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="timeline-item"
                    style={{ cursor: 'pointer' }}
                    onClick={() => onSelectProject(item.projectId)}
                  >
                    <div className="timeline-item-head">
                      <InteractionTypeBadge type={item.type} />
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {formatDateTime(item.date)}
                      </span>
                    </div>
                    <p className="timeline-summary">{item.summary}</p>
                    <div className="timeline-meta">
                      <strong style={{ color: 'var(--text-secondary)' }}>
                        {item.projectName}
                      </strong>
                      <span>·</span>
                      <span>{item.contactPerson}</span>
                      <ArrowRight
                        size={12}
                        style={{ marginLeft: 'auto', color: 'var(--primary)' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
