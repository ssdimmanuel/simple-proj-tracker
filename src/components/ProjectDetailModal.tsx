import React, { useEffect, useState } from 'react';
import {
  X,
  Check,
  ArrowRight,
  Plus,
  Trash2,
  Building2,
  Mail,
  Phone,
  User,
  Calendar,
  Edit3,
  CheckCircle2,
} from 'lucide-react';
import {
  CustomerInteraction,
  InteractionSentiment,
  InteractionType,
  ONBOARDING_STAGES,
  OnboardingStage,
  Project,
  ProjectPriority,
  STAGE_MAP,
} from '../types';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  generateId,
  getNextStage,
  getStageIndex,
  toLocalDateTimeInput,
} from '../utils';
import {
  INTERACTION_TYPE_META,
  InteractionTypeBadge,
  SentimentBadge,
} from './InteractionBadge';

interface ProjectDetailModalProps {
  project: Project;
  onClose: () => void;
  onChangeStage: (projectId: string, stage: OnboardingStage) => void;
  onAddInteraction: (
    projectId: string,
    interaction: CustomerInteraction
  ) => void;
  onDeleteInteraction: (projectId: string, interactionId: string) => void;
  onUpdateProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onChangeStage,
  onAddInteraction,
  onDeleteInteraction,
  onUpdateProject,
  onDeleteProject,
}) => {
  const [showLogForm, setShowLogForm] = useState(true);
  const [typeFilter, setTypeFilter] = useState<InteractionType | 'all'>('all');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Interaction form state
  const [intType, setIntType] = useState<InteractionType>('call');
  const [intDate, setIntDate] = useState(toLocalDateTimeInput());
  const [intContact, setIntContact] = useState(project.contactName);
  const [intAuthor, setIntAuthor] = useState(project.owner);
  const [intSentiment, setIntSentiment] =
    useState<InteractionSentiment>('positive');
  const [intSummary, setIntSummary] = useState('');
  const [intNextAction, setIntNextAction] = useState('');
  const [intFollowUp, setIntFollowUp] = useState('');

  // Edit project state
  const [editName, setEditName] = useState(project.name);
  const [editCompany, setEditCompany] = useState(project.company);
  const [editContactName, setEditContactName] = useState(project.contactName);
  const [editContactEmail, setEditContactEmail] = useState(
    project.contactEmail
  );
  const [editContactPhone, setEditContactPhone] = useState(
    project.contactPhone || ''
  );
  const [editOwner, setEditOwner] = useState(project.owner);
  const [editPriority, setEditPriority] = useState<ProjectPriority>(
    project.priority
  );
  const [editDealValue, setEditDealValue] = useState(
    project.dealValue ? String(project.dealValue) : ''
  );
  const [editTargetDate, setEditTargetDate] = useState(
    project.targetAcceptanceDate || ''
  );
  const [editSummary, setEditSummary] = useState(project.summary);

  const currentIdx = getStageIndex(project.stage);
  const nextStage = getNextStage(project.stage);
  const isAccepted = project.stage === 'customer_acceptance';

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!intSummary.trim()) return;
    const interaction: CustomerInteraction = {
      id: generateId('int'),
      date: new Date(intDate).toISOString(),
      type: intType,
      contactPerson: intContact.trim() || project.contactName,
      author: intAuthor.trim() || project.owner,
      summary: intSummary.trim(),
      nextAction: intNextAction.trim() || undefined,
      followUpDate: intFollowUp || undefined,
      sentiment: intSentiment,
    };
    onAddInteraction(project.id, interaction);
    setIntSummary('');
    setIntNextAction('');
    setIntFollowUp('');
    setIntDate(toLocalDateTimeInput());
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProject({
      ...project,
      name: editName.trim() || project.name,
      company: editCompany.trim() || project.company,
      contactName: editContactName.trim() || project.contactName,
      contactEmail: editContactEmail.trim(),
      contactPhone: editContactPhone.trim() || undefined,
      owner: editOwner.trim() || project.owner,
      priority: editPriority,
      dealValue: editDealValue ? Number(editDealValue) : undefined,
      targetAcceptanceDate: editTargetDate || undefined,
      summary: editSummary.trim(),
    });
    setIsEditing(false);
  };

  const sortedInteractions = [...project.interactions]
    .filter((i) => typeFilter === 'all' || i.type === typeFilter)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal modal-wide"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>
                {project.name}
              </h2>
              <span className={`badge priority-${project.priority}`}>
                {project.priority}
              </span>
              {isAccepted && (
                <span
                  className="badge"
                  style={{
                    background: 'var(--success-soft)',
                    color: '#047857',
                  }}
                >
                  <CheckCircle2 size={12} /> Onboarded & Accepted
                </span>
              )}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                flexWrap: 'wrap',
                marginTop: 6,
                fontSize: 12.5,
                color: 'var(--text-muted)',
              }}
            >
              <span
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <Building2 size={13} /> {project.company}
              </span>
              <span
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <User size={13} /> {project.contactName}
              </span>
              {project.contactEmail && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <Mail size={13} /> {project.contactEmail}
                </span>
              )}
              {project.contactPhone && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <Phone size={13} /> {project.contactPhone}
                </span>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setIsEditing((v) => !v)}
            >
              <Edit3 size={13} /> {isEditing ? 'Cancel Edit' : 'Edit'}
            </button>
            <button
              className="btn btn-danger-ghost btn-sm"
              title="Delete project"
              onClick={() => {
                if (
                  window.confirm(
                    `Delete "${project.name}" and all its interaction logs?`
                  )
                ) {
                  onDeleteProject(project.id);
                  onClose();
                }
              }}
            >
              <Trash2 size={14} />
            </button>
            <button className="btn btn-ghost btn-icon" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="modal-body">
          {/* Edit Form */}
          {isEditing ? (
            <form
              onSubmit={handleSaveEdit}
              className="interaction-form-box"
              style={{ marginBottom: 22 }}
            >
              <h3 style={{ margin: '0 0 12px', fontSize: 14 }}>
                Edit Project Details
              </h3>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Project Name</label>
                  <input
                    className="input"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Customer / Company</label>
                  <input
                    className="input"
                    value={editCompany}
                    onChange={(e) => setEditCompany(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Primary Contact</label>
                  <input
                    className="input"
                    value={editContactName}
                    onChange={(e) => setEditContactName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Contact Email</label>
                  <input
                    className="input"
                    type="email"
                    value={editContactEmail}
                    onChange={(e) => setEditContactEmail(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Contact Phone</label>
                  <input
                    className="input"
                    value={editContactPhone}
                    onChange={(e) => setEditContactPhone(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Internal Owner</label>
                  <input
                    className="input"
                    value={editOwner}
                    onChange={(e) => setEditOwner(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Priority</label>
                  <select
                    className="select"
                    value={editPriority}
                    onChange={(e) =>
                      setEditPriority(e.target.value as ProjectPriority)
                    }
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Deal Value (INR ₹)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    value={editDealValue}
                    onChange={(e) => setEditDealValue(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Target Acceptance Date</label>
                  <input
                    className="input"
                    type="date"
                    value={editTargetDate}
                    onChange={(e) => setEditTargetDate(e.target.value)}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Scope Summary</label>
                  <textarea
                    className="textarea"
                    value={editSummary}
                    onChange={(e) => setEditSummary(e.target.value)}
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
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                flexWrap: 'wrap',
                padding: '12px 16px',
                background: 'var(--bg-app)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                marginBottom: 20,
                fontSize: 13,
              }}
            >
              <div style={{ flex: 1, minWidth: 220 }}>
                <div
                  style={{
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    marginBottom: 2,
                  }}
                >
                  SCOPE SUMMARY
                </div>
                <div style={{ color: 'var(--text-primary)' }}>
                  {project.summary || 'No scope summary added.'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Owner
                  </div>
                  <strong>{project.owner}</strong>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Value
                  </div>
                  <strong>{formatCurrency(project.dealValue)}</strong>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {isAccepted ? 'Accepted On' : 'Target Acceptance'}
                  </div>
                  <strong>
                    {isAccepted
                      ? formatDate(project.acceptedAt)
                      : formatDate(project.targetAcceptanceDate)}
                  </strong>
                </div>
              </div>
            </div>
          )}

          {/* Onboarding Stage Stepper */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 10,
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: 14.5 }}>
                Onboarding Stage (Customer Contact → Customer Acceptance)
              </h3>
              <p
                style={{
                  margin: '2px 0 0',
                  fontSize: 12,
                  color: 'var(--text-muted)',
                }}
              >
                Click any stage below to update this project&apos;s onboarding
                progress.
              </p>
            </div>
            {nextStage && (
              <button
                className={
                  nextStage === 'customer_acceptance'
                    ? 'btn btn-success btn-sm'
                    : 'btn btn-primary btn-sm'
                }
                onClick={() => onChangeStage(project.id, nextStage)}
              >
                Advance to {STAGE_MAP[nextStage].label}{' '}
                <ArrowRight size={14} />
              </button>
            )}
          </div>

          <div className="stepper">
            {ONBOARDING_STAGES.map((stage, idx) => {
              const isCurrent = stage.id === project.stage;
              const isCompleted = idx < currentIdx || isAccepted;
              const reachedDate = project.stageHistory[stage.id];
              return (
                <button
                  key={stage.id}
                  type="button"
                  className={`step-btn ${isCompleted ? 'completed' : ''} ${
                    isCurrent ? 'current' : ''
                  }`}
                  style={
                    isCurrent ? { borderColor: stage.color } : undefined
                  }
                  onClick={() => onChangeStage(project.id, stage.id)}
                >
                  <div className="step-num">
                    <span>Stage {idx + 1}</span>
                    {isCompleted && (
                      <Check size={13} color="var(--success)" />
                    )}
                  </div>
                  <div className="step-label">{stage.label}</div>
                  <div className="step-date">
                    {reachedDate ? formatDate(reachedDate) : 'Pending'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Day-to-Day Customer Interactions */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 12,
              paddingTop: 12,
              borderTop: '1px solid var(--border)',
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: 15 }}>
                Day-to-Day Customer Interaction Log ({project.interactions.length})
              </h3>
              <p
                style={{
                  margin: '2px 0 0',
                  fontSize: 12,
                  color: 'var(--text-muted)',
                }}
              >
                Record daily calls, meetings, emails, demos, and follow-up
                commitments.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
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
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setShowLogForm((v) => !v)}
              >
                <Plus size={14} /> {showLogForm ? 'Hide Form' : 'Log Interaction'}
              </button>
            </div>
          </div>

          {showLogForm && (
            <form onSubmit={handleLogSubmit} className="interaction-form-box">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Interaction Type</label>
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
                  <label className="form-label">Customer Contact</label>
                  <input
                    className="input"
                    placeholder="Who did you interact with?"
                    value={intContact}
                    onChange={(e) => setIntContact(e.target.value)}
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
                    <option value="neutral">Neutral / Info Shared</option>
                    <option value="attention">Action Needed / Blocker</option>
                  </select>
                </div>
                <div className="form-field full">
                  <label className="form-label">
                    Interaction Summary & Details *
                  </label>
                  <textarea
                    className="textarea"
                    placeholder="What was discussed, decided, or requested by the customer today?"
                    value={intSummary}
                    onChange={(e) => setIntSummary(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Next Action (Optional)</label>
                  <input
                    className="input"
                    placeholder="e.g. Send revised proposal or staging creds"
                    value={intNextAction}
                    onChange={(e) => setIntNextAction(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Follow-up Date (Optional)</label>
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
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 12,
                  gap: 10,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 12,
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>Logged by:</span>
                  <input
                    className="input"
                    style={{ padding: '4px 8px', width: 150, fontSize: 12 }}
                    value={intAuthor}
                    onChange={(e) => setIntAuthor(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Plus size={14} /> Add to Log
                </button>
              </div>
            </form>
          )}

          {/* Timeline */}
          {sortedInteractions.length === 0 ? (
            <div className="empty-state">
              No interactions logged yet. Add your first customer touchpoint
              above.
            </div>
          ) : (
            <div className="timeline">
              {sortedInteractions.map((item) => (
                <div key={item.id} className="timeline-item">
                  <div className="timeline-item-head">
                    <div className="timeline-meta">
                      <InteractionTypeBadge type={item.type} />
                      <SentimentBadge sentiment={item.sentiment} />
                      <span>·</span>
                      <strong>{item.contactPerson}</strong>
                      <span>·</span>
                      <span>Logged by {item.author}</span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <span
                        style={{ fontSize: 12, color: 'var(--text-muted)' }}
                      >
                        {formatDateTime(item.date)}
                      </span>
                      <button
                        className="btn btn-ghost btn-icon"
                        title="Delete log entry"
                        onClick={() =>
                          onDeleteInteraction(project.id, item.id)
                        }
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <p className="timeline-summary">{item.summary}</p>
                  {item.nextAction && (
                    <div className="timeline-next">
                      <span>
                        <strong>Next action:</strong> {item.nextAction}
                      </span>
                      {item.followUpDate && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontWeight: 600,
                          }}
                        >
                          <Calendar size={12} /> Follow-up:{' '}
                          {formatDate(item.followUpDate)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
