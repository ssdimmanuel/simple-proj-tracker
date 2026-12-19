import React, { useEffect, useState } from 'react';
import { X, Plus } from 'lucide-react';
import {
  ONBOARDING_STAGES,
  OnboardingStage,
  Project,
  ProjectPriority,
} from '../types';
import { generateId } from '../utils';

interface NewProjectModalProps {
  onClose: () => void;
  onCreate: (project: Project) => void;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [owner, setOwner] = useState('');
  const [stage, setStage] = useState<OnboardingStage>('customer_contact');
  const [priority, setPriority] = useState<ProjectPriority>('medium');
  const [dealValue, setDealValue] = useState('');
  const [targetAcceptanceDate, setTargetAcceptanceDate] = useState('');
  const [summary, setSummary] = useState('');
  const [initialNote, setInitialNote] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !company.trim() || !contactName.trim()) return;

    const now = new Date().toISOString();
    const project: Project = {
      id: generateId('proj'),
      name: name.trim(),
      company: company.trim(),
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim() || undefined,
      owner: owner.trim() || 'Founder / PM',
      stage,
      priority,
      dealValue: dealValue ? Number(dealValue) : undefined,
      summary: summary.trim(),
      createdAt: now,
      targetAcceptanceDate: targetAcceptanceDate || undefined,
      acceptedAt: stage === 'customer_acceptance' ? now : undefined,
      stageHistory: {
        customer_contact: now,
        [stage]: now,
      },
      interactions: initialNote.trim()
        ? [
            {
              id: generateId('int'),
              date: now,
              type: 'call',
              contactPerson: contactName.trim(),
              author: owner.trim() || 'Founder / PM',
              summary: initialNote.trim(),
              sentiment: 'positive',
            },
          ]
        : [],
    };

    onCreate(project);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>Create New Project</h2>
            <p
              style={{
                margin: '3px 0 0',
                fontSize: 12.5,
                color: 'var(--text-muted)',
              }}
            >
              Start tracking a new customer project from initial contact to
              acceptance.
            </p>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-field full">
                <label className="form-label">Project Name *</label>
                <input
                  className="input"
                  placeholder="e.g. CRM Migration & Analytics Onboarding"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="form-field">
                <label className="form-label">Customer / Company *</label>
                <input
                  className="input"
                  placeholder="e.g. VahanGrid Logistics Pvt. Ltd."
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label">Primary Contact Name *</label>
                <input
                  className="input"
                  placeholder="e.g. Ananya Sharma"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label">Contact Email</label>
                <input
                  className="input"
                  type="email"
                  placeholder="ananya@company.in"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label">Contact Phone / WhatsApp</label>
                <input
                  className="input"
                  placeholder="+91 98201 44512"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label">Internal Owner</label>
                <input
                  className="input"
                  placeholder="e.g. Aarav Mehta"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label">Starting Stage</label>
                <select
                  className="select"
                  value={stage}
                  onChange={(e) =>
                    setStage(e.target.value as OnboardingStage)
                  }
                >
                  {ONBOARDING_STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">Priority</label>
                <select
                  className="select"
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as ProjectPriority)
                  }
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">Estimated Deal Value (INR ₹)</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  placeholder="1200000"
                  value={dealValue}
                  onChange={(e) => setDealValue(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label">Target Acceptance Date</label>
                <input
                  className="input"
                  type="date"
                  value={targetAcceptanceDate}
                  onChange={(e) => setTargetAcceptanceDate(e.target.value)}
                />
              </div>

              <div className="form-field full">
                <label className="form-label">Project Scope Summary</label>
                <textarea
                  className="textarea"
                  placeholder="Brief summary of deliverables and onboarding goals..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                />
              </div>

              <div className="form-field full">
                <label className="form-label">
                  Initial Customer Contact Note (Optional)
                </label>
                <input
                  className="input"
                  placeholder="Log the first inquiry, intro call, or referral note..."
                  value={initialNote}
                  onChange={(e) => setInitialNote(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Plus size={15} /> Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
