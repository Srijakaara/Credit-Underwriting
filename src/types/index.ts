// ============================================
// CORE TYPES — Pinnacle Credit Underwriting
// ============================================

// --------------------------------------------
// ROLES & PERSONAS
// --------------------------------------------
export type Role =
  | 'operational'
  | 'domain_lead'
  | 'auditor'
  | 'executive'
  | 'admin';

export type UserStatus = 'Active' | 'Suspended';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  department?: string;
  domain?: string; // for domain leads
  status?: UserStatus;
}

// --------------------------------------------
// LOAN SEGMENTS
// --------------------------------------------
export type LoanSegment = 'Retail' | 'SME' | 'Secured' | 'Unsecured';

export type ApplicationStatus =
  | 'Pending'
  | 'In Review'
  | 'Approved'
  | 'Rejected'
  | 'Escalated'
  | 'Finalized'
  | 'Auto-Approved'
  | 'Auto-Rejected';

export type Priority = 'High' | 'Medium' | 'Low';

export type DecisionType = 'Approve' | 'Reject' | 'Override' | 'Escalate';

export type FinalDecision = 'Approved' | 'Rejected' | 'Conditional';

// --------------------------------------------
// APPLICATION
// --------------------------------------------
export interface Applicant {
  id: string;
  name: string;
  age: number;
  occupation: string;
  employer?: string;
  annualIncome: number;
  city: string;
  state: string;
  existingCustomer: boolean;
  customerSince?: string;
}

export interface Application {
  id: string;
  referenceNumber: string;
  applicant: Applicant;
  loanAmount: number;
  loanPurpose: string;
  loanTenure: number; // months
  segment: LoanSegment;
  status: ApplicationStatus;
  priority: Priority;
  submittedAt: string; // ISO date string
  assignedTo?: string; // User ID
  escalatedTo?: string; // Domain Lead User ID
  decisionAt?: string;
  finalDecision?: FinalDecision;
  slaDeadline: string; // ISO date string
  slaBreached: boolean;
}

// --------------------------------------------
// AI DECISION PACKAGE
// --------------------------------------------
export type AIRecommendation = 'Approve' | 'Reject' | 'Review';
export type RiskRating = 'Low' | 'Medium' | 'High' | 'Critical';
export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface CreditHistoryData {
  creditScore: number;
  creditBureau: string;
  paymentHistory: string;
  existingLoans: number;
  defaultHistory: boolean;
  creditUtilization: number; // percentage
  oldestAccount: string;
  inquiriesLast6Months: number;
  summary: string;
}

export interface BankingBehaviourData {
  primaryBank: string;
  accountAge: string;
  averageMonthlyBalance: number;
  salaryCredit: boolean;
  averageSalaryCredit: number;
  overdraftInstances: number;
  savingsPattern: string;
  summary: string;
}

export interface TransactionIntelligenceData {
  monthlyInflow: number;
  monthlyOutflow: number;
  emiObligations: number;
  discretionarySpend: number;
  irregularTransactions: number;
  cashWithdrawalPattern: string;
  merchantCategories: string[];
  summary: string;
}

export interface BehaviouralIndicatorsData {
  applicationCompleteness: number; // percentage
  documentSubmissionSpeed: string;
  responseToQueries: string;
  digitalEngagement: string;
  consistencyScore: number;
  summary: string;
}

export interface InternalRelationshipData {
  existingProducts: string[];
  relationshipScore: number;
  crossSellHistory: string;
  complaintHistory: number;
  npaHistory: boolean;
  loyaltyTier: string;
  summary: string;
}

export interface SupportingIntelligence {
  creditHistory: CreditHistoryData;
  bankingBehaviour: BankingBehaviourData;
  transactionIntelligence: TransactionIntelligenceData;
  behaviouralIndicators: BehaviouralIndicatorsData;
  internalRelationship: InternalRelationshipData;
}

export interface AIDecisionPackage {
  applicationId: string;
  overallRecommendation: AIRecommendation;
  confidence: number; // 0-100
  confidenceLevel: ConfidenceLevel;
  riskRating: RiskRating;
  executiveSummary: string;
  positiveDrivers: string[];
  riskDrivers: string[];
  assessmentFramework: string;
  detectedSegment: LoanSegment;
  supportingIntelligence: SupportingIntelligence;
  version: string;
  generatedAt: string; // ISO date string
}

// --------------------------------------------
// DECISION RECORD
// --------------------------------------------
export interface OverrideRecord {
  originalRecommendation: AIRecommendation;
  overriddenTo: FinalDecision;
  reason: string;
  capturedAsLearningSignal: boolean;
}

export interface Decision {
  id: string;
  applicationId: string;
  decidedBy: string; // User ID
  decidedByName: string;
  decidedByRole: Role;
  decidedAt: string; // ISO date string
  decision: DecisionType;
  finalDecision?: FinalDecision;
  override?: OverrideRecord;
  operationalNotes: string;
  escalationReason?: string;
  domainLeadNotes?: string;
}

// --------------------------------------------
// AUDIT TRAIL & REPLAY
// --------------------------------------------
export type AuditEventType =
  | 'Application Submitted'
  | 'AI Assessment Generated'
  | 'Business Rules Evaluated'
  | 'Case Opened'
  | 'Case Reviewed'
  | 'Decision Made'
  | 'Override Applied'
  | 'Case Escalated'
  | 'Domain Lead Review'
  | 'Final Decision Recorded'
  | 'Learning Signal Captured';

export interface AuditEvent {
  id: string;
  timestamp: string; // ISO date string
  actor: string; // User name or "System"
  actorRole?: Role | 'System';
  eventType: AuditEventType;
  details: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface AuditTrail {
  caseId: string;
  events: AuditEvent[];
  learningSignalCaptured: boolean;
}

// --------------------------------------------
// EXECUTIVE DASHBOARD
// --------------------------------------------
export interface PortfolioKPI {
  label: string;
  value: number | string;
  change: number; // percentage change
  trend: 'up' | 'down' | 'flat';
  unit?: string;
}

export interface SegmentPerformance {
  segment: LoanSegment;
  totalApplications: number;
  approvalRate: number;
  avgDecisionTime: number; // hours
  npaRate: number;
  aiAdoptionRate: number;
}

export interface TrendDataPoint {
  period: string;
  before: number;
  after: number;
}

// --------------------------------------------
// ADMIN CONSOLE
// --------------------------------------------
export interface AutonomyEnvelope {
  segment: LoanSegment;
  maxAutoApproveAmount: number;
  minConfidenceThreshold: number;
  requiresHumanReview: boolean;
  escalationThreshold: number;
}

export interface ReleaseGate {
  id: string;
  name: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  approvedBy?: string;
  approvedAt?: string;
  description: string;
}