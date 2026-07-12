import type { Role, LoanSegment, ApplicationStatus } from '@/types';

// --------------------------------------------
// ROLE LABELS
// --------------------------------------------
export const ROLE_LABELS: Record<Role, string> = {
  operational: 'Operational User',
  domain_lead: 'Domain Lead',
  auditor: 'Auditor',
  executive: 'Business Executive',
  admin: 'Administrator',
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  operational: 'Review AI assessments, validate supporting intelligence, and make lending decisions',
  domain_lead: 'Handle escalated cases, apply expert judgement, and finalize policy-sensitive decisions',
  auditor: 'Review decision trails, verify governance compliance, and capture learning signals',
  executive: 'Monitor portfolio performance, track KPIs, and oversee underwriting outcomes',
  admin: 'Configure platform settings, manage user roles, and control AI autonomy thresholds',
};

// --------------------------------------------
// LOAN SEGMENTS
// --------------------------------------------
export const SEGMENT_FRAMEWORKS: Record<LoanSegment, string> = {
  Retail: 'Retail Unsecured Assessment Framework v2.1',
  SME: 'SME Credit Assessment Framework v3.0',
  Secured: 'Secured Lending Assessment Framework v1.8',
  Unsecured: 'Unsecured Personal Loan Framework v2.4',
};

export const SEGMENT_COLORS: Record<LoanSegment, string> = {
  Retail: 'text-[var(--chart-blue)] bg-blue-50',
  SME: 'text-[var(--chart-purple)] bg-purple-50',
  Secured: 'text-[var(--chart-teal)] bg-teal-50',
  Unsecured: 'text-[var(--chart-amber)] bg-amber-50',
};

// --------------------------------------------
// APPLICATION STATUSES
// --------------------------------------------
export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  'Pending': 'Pending',
  'In Review': 'In Review',
  'Approved': 'Approved',
  'Rejected': 'Rejected',
  'Escalated': 'Escalated',
  'Finalized': 'Finalized',
  'Auto-Approved': 'Auto-Approved',
  'Auto-Rejected': 'Auto-Rejected',
};

// --------------------------------------------
// NAVIGATION — per role
// --------------------------------------------
export const ROLE_HOME_ROUTES: Record<Role, string> = {
  operational: '/operational/dashboard',
  domain_lead: '/domainlead/queue',
  auditor: '/auditor/console',
  executive: '/executive/dashboard',
  admin: '/admin/console',
};

// --------------------------------------------
// SLA THRESHOLDS (hours)
// --------------------------------------------
export const SLA_THRESHOLDS: Record<LoanSegment, number> = {
  Retail: 2,
  SME: 24,
  Secured: 48,
  Unsecured: 4,
};

// --------------------------------------------
// CHART COLORS (ordered for consistent series)
// --------------------------------------------
export const CHART_COLORS = [
  '#3b82f6', // blue
  '#14b8a6', // teal-green
  '#f59e0b', // amber
  '#22c55e', // green
  '#8b5cf6', // purple
  '#ef4444', // red
] as const;

// --------------------------------------------
// CONFIDENCE THRESHOLDS
// --------------------------------------------
export const CONFIDENCE_THRESHOLDS = {
  HIGH: 80,
  MEDIUM: 50,
  LOW: 0,
} as const;

// --------------------------------------------
// MOCK USER IDs
// --------------------------------------------
export const MOCK_USERS = {
  OPERATIONAL_1: 'usr_op_001',
  OPERATIONAL_2: 'usr_op_002',
  DOMAIN_LEAD_1: 'usr_dl_001',
  AUDITOR_1: 'usr_aud_001',
  EXECUTIVE_1: 'usr_exec_001',
  ADMIN_1: 'usr_adm_001',
} as const;