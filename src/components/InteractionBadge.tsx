import React from 'react';
import {
  Phone,
  Mail,
  Users,
  MonitorPlay,
  MessageSquare,
  Flag,
} from 'lucide-react';
import { InteractionSentiment, InteractionType } from '../types';

export const INTERACTION_TYPE_META: Record<
  InteractionType,
  { label: string; color: string; bg: string; icon: React.ReactNode }
> = {
  call: {
    label: 'Phone Call',
    color: '#0284c7',
    bg: 'rgba(2, 132, 199, 0.1)',
    icon: <Phone size={12} />,
  },
  meeting: {
    label: 'Meeting',
    color: '#7c3aed',
    bg: 'rgba(124, 58, 237, 0.1)',
    icon: <Users size={12} />,
  },
  email: {
    label: 'Email',
    color: '#4f46e5',
    bg: 'rgba(79, 70, 229, 0.1)',
    icon: <Mail size={12} />,
  },
  demo: {
    label: 'Demo / UAT',
    color: '#db2777',
    bg: 'rgba(219, 39, 119, 0.1)',
    icon: <MonitorPlay size={12} />,
  },
  chat: {
    label: 'WhatsApp / Slack',
    color: '#0d9488',
    bg: 'rgba(13, 148, 136, 0.1)',
    icon: <MessageSquare size={12} />,
  },
  milestone: {
    label: 'Milestone',
    color: '#059669',
    bg: 'rgba(5, 150, 105, 0.12)',
    icon: <Flag size={12} />,
  },
};

export function InteractionTypeBadge({ type }: { type: InteractionType }) {
  const meta = INTERACTION_TYPE_META[type];
  return (
    <span
      className="badge"
      style={{ color: meta.color, background: meta.bg }}
    >
      {meta.icon}
      {meta.label}
    </span>
  );
}

export function SentimentBadge({
  sentiment,
}: {
  sentiment: InteractionSentiment;
}) {
  const label =
    sentiment === 'positive'
      ? 'Positive'
      : sentiment === 'attention'
      ? 'Action Needed'
      : 'Neutral';
  return <span className={`badge sentiment-${sentiment}`}>{label}</span>;
}
