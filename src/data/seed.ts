import { Project } from '../types';

export const SEED_PROJECTS: Project[] = [
  // Active projects (Customer Contact)
  {
    id: 'proj-og-box',
    name: 'OG Box Restaurant App',
    company: 'OG Box',
    contactName: 'Primary Contact (Edit)',
    contactEmail: '',
    contactPhone: '',
    owner: 'Founder',
    stage: 'customer_contact',
    priority: 'high',
    summary:
      'Restaurant ordering, menu management, and customer engagement app tailored for OG Box.',
    createdAt: '2026-12-19T22:00:00+05:30',
    stageHistory: {
      customer_contact: '2026-12-19T22:00:00+05:30',
    },
    interactions: [
      {
        id: 'int-og-1',
        date: '2026-12-19T22:00:00+05:30',
        type: 'milestone',
        contactPerson: 'OG Box Team',
        author: 'Founder',
        summary:
          'Project created and added to onboarding pipeline at Customer Contact stage.',
        nextAction:
          'Log first customer call & capture core restaurant app requirements',
        sentiment: 'positive',
      },
    ],
  },
  {
    id: 'proj-construction-portal',
    name: 'Construction Management & Customer Portal App',
    company: 'Small / Medium Builders',
    contactName: 'Primary Contact (Edit)',
    contactEmail: '',
    contactPhone: '',
    owner: 'Founder',
    stage: 'customer_contact',
    priority: 'high',
    summary:
      'End-to-end construction progress tracking, site updates, payment milestones, and homebuyer/client portal for small and medium builders in India.',
    createdAt: '2026-12-19T22:00:00+05:30',
    stageHistory: {
      customer_contact: '2026-12-19T22:00:00+05:30',
    },
    interactions: [
      {
        id: 'int-const-1',
        date: '2026-12-19T22:00:00+05:30',
        type: 'milestone',
        contactPerson: 'Builder Contact',
        author: 'Founder',
        summary:
          'Project created and added to onboarding pipeline at Customer Contact stage.',
        nextAction:
          'Schedule discovery call to map builder site workflows & customer portal features',
        sentiment: 'positive',
      },
    ],
  },
  {
    id: 'proj-psychiatric-clinic',
    name: 'Psychiatric Clinic Management & Patient Care App',
    company: 'Psychiatric Clinic',
    contactName: 'Clinic Doctor / Admin (Edit)',
    contactEmail: '',
    contactPhone: '',
    owner: 'Founder',
    stage: 'customer_contact',
    priority: 'medium',
    summary:
      'Practical app for psychiatric clinics covering appointment scheduling, confidential patient notes, follow-up reminders, and prescription/session tracking.',
    createdAt: '2026-12-19T22:00:00+05:30',
    stageHistory: {
      customer_contact: '2026-12-19T22:00:00+05:30',
    },
    interactions: [
      {
        id: 'int-psych-1',
        date: '2026-12-19T22:00:00+05:30',
        type: 'milestone',
        contactPerson: 'Clinic Team',
        author: 'Founder',
        summary:
          'Project created and added to onboarding pipeline at Customer Contact stage.',
        nextAction:
          'Discuss daily clinic pain points & privacy/consent requirements',
        sentiment: 'positive',
      },
    ],
  },

  // Completed / Accepted projects (Customer Acceptance)
  {
    id: 'proj-kalavastra',
    name: 'D2C Boutique Order & WhatsApp Tracking App',
    company: 'KalaVastra Studio (Jaipur)',
    contactName: 'Ritu Rathore',
    contactEmail: 'ritu@kalavastra.in',
    contactPhone: '+91 98290 44120',
    owner: 'Founder',
    stage: 'customer_acceptance',
    priority: 'medium',
    dealValue: 750000,
    summary:
      'Custom catalogue, Razorpay UPI checkout, and automated WhatsApp order status updates for a Jaipur ethnic wear D2C brand.',
    createdAt: '2026-09-10T10:00:00+05:30',
    targetAcceptanceDate: '2026-10-12',
    acceptedAt: '2026-10-08T17:30:00+05:30',
    stageHistory: {
      customer_contact: '2026-09-10T10:00:00+05:30',
      discovery: '2026-09-13T11:30:00+05:30',
      proposal: '2026-09-17T15:00:00+05:30',
      kickoff: '2026-09-21T10:00:00+05:30',
      delivery: '2026-09-29T16:00:00+05:30',
      customer_acceptance: '2026-10-08T17:30:00+05:30',
    },
    interactions: [
      {
        id: 'int-kala-1',
        date: '2026-10-08T17:30:00+05:30',
        type: 'milestone',
        contactPerson: 'Ritu Rathore',
        author: 'Founder',
        summary:
          'Customer signed off on UAT after first 120 live festive orders processed smoothly with WhatsApp tracking.',
        sentiment: 'positive',
      },
      {
        id: 'int-kala-2',
        date: '2026-10-03T12:15:00+05:30',
        type: 'demo',
        contactPerson: 'Ritu Rathore',
        author: 'Founder',
        summary:
          'Demonstrated COD confirmation flow and Shiprocket label generation. Zero issues raised.',
        sentiment: 'positive',
      },
    ],
  },
  {
    id: 'proj-swasthyapath',
    name: 'Diagnostic Lab Report & Home Collection App',
    company: 'SwasthyaPath Labs (Pune)',
    contactName: 'Dr. Milind Gokhale',
    contactEmail: 'milind@swasthyapath.in',
    contactPhone: '+91 98220 71543',
    owner: 'Founder',
    stage: 'customer_acceptance',
    priority: 'high',
    dealValue: 1100000,
    summary:
      'Phlebotomist home-collection booking app, automated PDF lab report delivery on WhatsApp, and branch billing dashboard.',
    createdAt: '2026-10-01T09:30:00+05:30',
    targetAcceptanceDate: '2026-11-08',
    acceptedAt: '2026-11-04T16:00:00+05:30',
    stageHistory: {
      customer_contact: '2026-10-01T09:30:00+05:30',
      discovery: '2026-10-05T14:00:00+05:30',
      proposal: '2026-10-10T11:00:00+05:30',
      kickoff: '2026-10-15T10:30:00+05:30',
      delivery: '2026-10-25T15:00:00+05:30',
      customer_acceptance: '2026-11-04T16:00:00+05:30',
    },
    interactions: [
      {
        id: 'int-swas-1',
        date: '2026-11-04T16:00:00+05:30',
        type: 'email',
        contactPerson: 'Dr. Milind Gokhale',
        author: 'Founder',
        summary:
          'Formal acceptance received over email. All 4 Pune collection centres and 18 field phlebotomists are actively using the app.',
        sentiment: 'positive',
      },
      {
        id: 'int-swas-2',
        date: '2026-10-29T11:00:00+05:30',
        type: 'meeting',
        contactPerson: 'Lab Ops Team',
        author: 'Founder',
        summary:
          'Completed staff training session on barcode sample scanning and automated PDF report dispatch.',
        sentiment: 'positive',
      },
    ],
  },
  {
    id: 'proj-bharattrade',
    name: 'B2B Wholesale Inventory & GST Billing App',
    company: 'BharatTrade Distributors (Ahmedabad)',
    contactName: 'Kunal Patel',
    contactEmail: 'kunal@bharattrade.in',
    contactPhone: '+91 98250 33981',
    owner: 'Founder',
    stage: 'customer_acceptance',
    priority: 'high',
    dealValue: 1450000,
    summary:
      'Mobile order-taking app for field sales reps with real-time godown stock, retailer credit limits, and GST/Tally invoice sync.',
    createdAt: '2026-10-20T10:15:00+05:30',
    targetAcceptanceDate: '2026-12-05',
    acceptedAt: '2026-11-30T18:10:00+05:30',
    stageHistory: {
      customer_contact: '2026-10-20T10:15:00+05:30',
      discovery: '2026-10-24T13:00:00+05:30',
      proposal: '2026-10-30T16:00:00+05:30',
      kickoff: '2026-11-05T11:00:00+05:30',
      delivery: '2026-11-18T14:30:00+05:30',
      customer_acceptance: '2026-11-30T18:10:00+05:30',
    },
    interactions: [
      {
        id: 'int-bharat-1',
        date: '2026-11-30T18:10:00+05:30',
        type: 'milestone',
        contactPerson: 'Kunal Patel',
        author: 'Founder',
        summary:
          'Project formally accepted! Sales team logged 300+ retailer orders in the first week with clean Tally GST reconciliation.',
        sentiment: 'positive',
      },
      {
        id: 'int-bharat-2',
        date: '2026-11-24T15:20:00+05:30',
        type: 'chat',
        contactPerson: 'Kunal Patel',
        author: 'Founder',
        summary:
          'Confirmed on WhatsApp that retailer credit-limit alerts are working as expected for Gujarat beat reps.',
        sentiment: 'positive',
      },
    ],
  },
];
