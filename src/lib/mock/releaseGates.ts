import type { ReleaseGate } from '@/types';

// --------------------------------------------
// MODEL RELEASE GATES — mock data
// --------------------------------------------
// Mirrors the PRD's release-gating language:
//  - Shadow gate: candidate model must reach >= 88% agreement with expert
//    (domain lead) decisions on a shadow-mode traffic sample before promotion.
//  - Production-band gate: once promoted, model must sustain >= 92% of
//    decisions with no safety incident (post-hoc override, complaint, or
//    regulatory flag) to remain in the autonomous production band.
// --------------------------------------------

export type Pillar =
  | 'Multi-Signal Scoring'
  | 'Segment-Specific Models'
  | 'Explainable Decisioning'
  | 'Compounding Risk Memory';

export interface ModelRelease extends ReleaseGate {
  pillar: Pillar;
  version: string;
  modelCardSummary: string;
  biasReportStatus: 'Passed' | 'Flagged' | 'Pending';
  rollbackPlan: string;
  shadowGate: {
    expertAgreementPct: number;
    threshold: number; // 88
    passed: boolean;
  };
  productionGate: {
    noSafetyIncidentPct: number;
    threshold: number; // 92
    passed: boolean;
  };
}

export const MOCK_MODEL_RELEASES: ModelRelease[] = [
  {
    id: 'rel_mss_v2_1_3',
    name: 'Multi-Signal Scoring v2.1.3',
    pillar: 'Multi-Signal Scoring',
    version: '2.1.3',
    status: 'Approved',
    approvedBy: 'Vikram Singh',
    approvedAt: '2026-06-28T10:15:00.000Z',
    description: 'Blends credit bureau, banking behaviour, transaction and relationship signals into a single confidence-scored recommendation.',
    modelCardSummary: 'Gradient-boosted ensemble trained on 5 signal families across 340K historical decisions. Retrained monthly; last retrain 3 days ago.',
    biasReportStatus: 'Passed',
    rollbackPlan: 'Auto-rollback to v2.0.9 if production-band gate breaches 3 consecutive days; one-click revert from Admin Console.',
    shadowGate: { expertAgreementPct: 91, threshold: 88, passed: true },
    productionGate: { noSafetyIncidentPct: 96, threshold: 92, passed: true },
  },
  {
    id: 'rel_ssm_v1_4_0',
    name: 'Segment-Specific Models v1.4.0',
    pillar: 'Segment-Specific Models',
    version: '1.4.0',
    status: 'Pending',
    description: 'Dedicated scoring sub-models per loan segment (Retail, SME, Secured, Unsecured) to capture segment-specific risk drivers.',
    modelCardSummary: 'Four segment sub-models, each fine-tuned on segment-specific transaction and bureau features. Currently in shadow evaluation for SME.',
    biasReportStatus: 'Pending',
    rollbackPlan: 'Segment sub-models can be individually disabled per-segment without affecting other segments; falls back to unified model.',
    shadowGate: { expertAgreementPct: 86, threshold: 88, passed: false },
    productionGate: { noSafetyIncidentPct: 0, threshold: 92, passed: false },
  },
  {
    id: 'rel_xd_v3_0_1',
    name: 'Explainable Decisioning v3.0.1',
    pillar: 'Explainable Decisioning',
    version: '3.0.1',
    status: 'Approved',
    approvedBy: 'Vikram Singh',
    approvedAt: '2026-06-15T09:00:00.000Z',
    description: 'Generates human-readable rationale, positive/risk drivers and evidence citations for every AI recommendation.',
    modelCardSummary: 'Rationale-generation layer on top of the scoring ensemble; validated for factual consistency against underlying evidence.',
    biasReportStatus: 'Passed',
    rollbackPlan: 'Rationale layer can be disabled independently; falls back to structured driver list without narrative summary.',
    shadowGate: { expertAgreementPct: 93, threshold: 88, passed: true },
    productionGate: { noSafetyIncidentPct: 98, threshold: 92, passed: true },
  },
  {
    id: 'rel_crm_v1_0_0',
    name: 'Compounding Risk Memory v1.0.0',
    pillar: 'Compounding Risk Memory',
    version: '1.0.0',
    status: 'Rejected',
    approvedBy: 'Vikram Singh',
    approvedAt: '2026-06-02T14:30:00.000Z',
    description: 'Institutional learning layer capturing override patterns and escalation outcomes to refine future assessment frameworks.',
    modelCardSummary: 'Learns from captured override/learning signals; rejected pending expanded bias review after shadow gate miss.',
    biasReportStatus: 'Flagged',
    rollbackPlan: 'Not promoted — remains disabled; learning signals continue to be captured for future retraining candidates.',
    shadowGate: { expertAgreementPct: 82, threshold: 88, passed: false },
    productionGate: { noSafetyIncidentPct: 0, threshold: 92, passed: false },
  },
];
