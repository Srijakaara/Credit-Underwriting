import type { LoanSegment } from '@/types';

// --------------------------------------------
// GOVERNANCE TELEMETRY — mock data
// --------------------------------------------
// Weekly bias probe results per segment (fairness monitoring)
export interface BiasProbeResult {
  segment: LoanSegment;
  result: 'Pass' | 'Fail';
  disparateImpactRatio: number; // ideal ~1.0, flagged if < 0.8
  lastRunAt: string;
}

export const MOCK_BIAS_PROBES: BiasProbeResult[] = [
  { segment: 'Retail', result: 'Pass', disparateImpactRatio: 0.96, lastRunAt: '2026-07-07T06:00:00.000Z' },
  { segment: 'SME', result: 'Pass', disparateImpactRatio: 0.91, lastRunAt: '2026-07-07T06:00:00.000Z' },
  { segment: 'Secured', result: 'Pass', disparateImpactRatio: 0.94, lastRunAt: '2026-07-07T06:00:00.000Z' },
  { segment: 'Unsecured', result: 'Fail', disparateImpactRatio: 0.77, lastRunAt: '2026-07-07T06:00:00.000Z' },
];

// Override-rate trend, last 8 weeks (percentage of decisions overridden by humans)
export interface OverrideRateWeek {
  week: string;
  overrideRate: number;
}

export const MOCK_OVERRIDE_RATE_TREND: OverrideRateWeek[] = [
  { week: 'W1', overrideRate: 6.2 },
  { week: 'W2', overrideRate: 5.8 },
  { week: 'W3', overrideRate: 5.1 },
  { week: 'W4', overrideRate: 4.9 },
  { week: 'W5', overrideRate: 4.4 },
  { week: 'W6', overrideRate: 4.6 },
  { week: 'W7', overrideRate: 4.1 },
  { week: 'W8', overrideRate: 3.9 },
];

// Model drift signal — population stability index (PSI) trend on key features
export interface DriftSignal {
  metric: string;
  currentValue: number;
  threshold: number;
  status: 'Stable' | 'Watch' | 'Drift Detected';
}

export const MOCK_DRIFT_SIGNAL: DriftSignal = {
  metric: 'Population Stability Index (credit signals)',
  currentValue: 0.09,
  threshold: 0.15,
  status: 'Stable',
};
