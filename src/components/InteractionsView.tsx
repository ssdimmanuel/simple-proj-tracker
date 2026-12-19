import React, { useMemo, useState } from 'react';
import { Search, Plus, Calendar, ArrowUpRight } from 'lucide-react';
import {
  CustomerInteraction,
  InteractionSentiment,
  InteractionType,
  Project,
  STAGE_MAP,
} from '../types';
import {
  formatDate,
  formatDateTime,
  generateId,
  toLocalDateTimeInput,
} from '../utils';
import {
  INTERACTION_TYPE_META,
  InteractionTypeBadge,
  SentimentBadge,
} from './InteractionBadge';

interface InteractionsViewProps {
  projects: Project[];
  onAddInteraction: (
    projectId: string,
    interaction: CustomerInteraction
  ) => void;
  onSelectProject: (projectId: string) => void;
}

export const InteractionsView: React.FC<InteractionsViewProps> = ({
  projects,
  onAddInteraction,
  onSelectProject,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<InteractionType | 'all'>('all');
  const [sentimentFilter, setSentimentFilter] = useState<
    InteractionSentiment | 'all'
  >('all');
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  // Quick-add state
  const [projectId, setProjectId] = useState(projects[0]?.id || '');
  const [intType, setIntType] = useState<InteractionType>('call');
  const [intDate, setIntDate] = useState(toLocalDateTimeInput());
  const [intSentiment, setIntSentiment] =
    useState<InteractionSentiment>('positive');
  const [intSummary, setIntSummary] = useState('');
  const [intNextAction, setIntNextAction] = useState('');
  const [intFollowUp, setIntFollowUp] = useState('');

  const allEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects
      .flatMap((p) =>
        p.interactions.map((i) => ({
          ...i,
          projectId: p.id,
          projectName: p.name,
          company: p.company,
          stage: p.stage,
        }))
      )
      .filter((entry) => {
        if (typeFilter !== 'all' && entry.type !== typeFilter) return false;
        if (sentimentFilter !== 'all' && entry.sentiment !== sentimentFilter)
          return false;
        if (!q) return true;
        return (
          entry.summary.toLowerCase().includes(q) ||
          entry.projectName.toLowerCase().includes(q) ||
          entry.company.toLowerCase().includes(q) ||
          entry.contactPerson.toLowerCase().includes(q) ||
          (entry.nextAction || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [projects, search, typeFilter, sentimentFilter]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const targetProject = projects.find((p) => p.id === projectId);
    if (!targetProject || !intSummary.trim()) return;

    onAddInteraction(targetProject.id, {
      id: generateId('int'),
      date: new Date(intDate).toISOString(),
      type: intType,
      contactPerson: targetProject.contactName,
      author: targetProject.owner,
      summary: intSummary.trim(),
      nextAction: intNextAction.trim() || undefined,
      followUpDate: intFollowUp || undefined,
      sentiment: intSentiment,
    });

    setIntSummary('');
    setIntNextAction('');
    setIntFollowUp('');
    setIntDate(toLocalDateTimeInput());
    setShowQuickAdd(false);
  };

  return (
    <div>
      <div className="toolbar">
        <div className="toolbar-group">
          <div className="search-box">
            <Search size={15} />
            <input
              className="input"
              placeholder="Search notes, projects, contacts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as InteractionType | 'all')
            }
          >
            <option value="all">All Types</option>
            {Object.entries(INTERACTION_TYPE_META).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={sentimentFilter}
            onChange={(e) =>
              setSentimentFilter(e.target.value as InteractionSentiment | 'all')
            }
          >
            <option value="all">All Outcomes</option>
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="attention">Action Needed</option>
          </select>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => {
            if (!projectId && projects[0]) setProjectId(projects[0].id);
            setShowQuickAdd((v) => !v);
          }}
          disabled={projects.length === 0}
        >
          <Plus size={15} /> {showQuickAdd ? 'Close Form' : 'Quick Log Interaction'}
        </button>
      </div>

      {showQuickAdd && projects.length > 0 && (
        <form
          onSubmit={handleQuickAdd}
          className="card"
          style={{ padding: 20, marginBottom: 20 }}
        >
          <h3 style={{ margin: '0 0 14px', fontSize: 15 }}>
            Log Day-to-Day Customer Interaction
          </h3>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Project *</label>
              <select
                className="select"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                required
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.company})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Type</label>
              <select
                className="select"
                value={intType}
                onChange={(e) =>
                  setIntType(e.target.value as InteractionType)
                }
              >
                {Object.entries(INTERACTION_TYPE_META).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Date & Time</label>
              <input
                className="input"
                type="datetime-local"
                value={intDate}
                onChange={(e) => setIntDate(e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label">Outcome / Sentiment</label>
              <select
                className="select"
                value={intSentiment}
                onChange={(e) =>
                  setIntSentiment(e.target.value as InteractionSentiment)
                }
              >
                <option value="positive">Positive / On Track</option>
                <option value="neutral">Neutral</option>
                <option value="attention">Action Needed / Blocker</option>
              </select>
            </div>
            <div className="form-field full">
              <label className="form-label">Summary *</label>
              <textarea
                className="textarea"
                placeholder="Key takeaways from today's interaction..."
                value={intSummary}
                onChange={(e) => setIntSummary(e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label">Next Action</label>
              <input
                className="input"
                placeholder="Optional next step"
                value={intNextAction}
                onChange={(e) => setIntNextAction(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Follow-up Date</label>
              <input
                className="input"
                type="date"
                value={intFollowUp}
                onChange={(e) => setIntFollowUp(e.target.value)}
              />
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 8,
              marginTop: 14,
            }}
          >
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowQuickAdd(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Save Interaction
            </button>
          </div>
        </form>
      )}

      {allEntries.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            No customer interactions match your filter.
          </div>
        </div>
      ) : (
        <div className="timeline">
          {allEntries.map((entry) => {
            const stage = STAGE_MAP[entry.stage];
            return (
              <div key={entry.id} className="timeline-item">
                <div className="timeline-item-head">
                  <div className="timeline-meta">
                    <InteractionTypeBadge type={entry.type} />
                    <SentimentBadge sentiment={entry.sentiment} />
                    <span
                      className="badge"
                      style={{
                        background: stage.bg,
                        color: stage.color,
                      }}
                    >
                      {stage.label}
                    </span>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '2px 6px', color: 'var(--primary)' }}
                      onClick={() => onSelectProject(entry.projectId)}
                    >
                      {entry.projectName} ({entry.company})
                      <ArrowUpRight size={13} />
                    </button>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {formatDateTime(entry.date)}
                  </span>
                </div>

                <p className="timeline-summary">{entry.summary}</p>

                <div className="timeline-meta">
                  <span>Contact: {entry.contactPerson}</span>
                  <span>·</span>
                  <span>Logged by: {entry.author}</span>
                </div>

                {entry.nextAction && (
                  <div className="timeline-next">
                    <span>
                      <strong>Next action:</strong> {entry.nextAction}
                    </span>
                    {entry.followUpDate && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontWeight: 600,
                        }}
                      >
                        <Calendar size={12} /> {formatDate(entry.followUpDate)}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
