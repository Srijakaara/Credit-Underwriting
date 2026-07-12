import type { AuditTrail, AuditEvent, AuditEventType } from '@/types';
import { MOCK_APPLICATIONS } from './applications';

// --------------------------------------------
// GENERATE AUDIT TRAIL for finalized cases
// --------------------------------------------
function generateAuditTrail(applicationId: string, hasOverride: boolean = false): AuditTrail {
  const app = MOCK_APPLICATIONS.find(a => a.id === applicationId);
  if (!app) return { caseId: applicationId, events: [], learningSignalCaptured: false };

  const baseTime = new Date(app.submittedAt);
  const events: AuditEvent[] = [];

  const addEvent = (
    minutesAfter: number,
    actor: string,
    actorRole: AuditEvent['actorRole'],
    eventType: AuditEventType,
    details: string,
    metadata?: Record<string, string | number | boolean>
  ) => {
    events.push({
      id: `evt_${applicationId}_${events.length + 1}`,
      timestamp: new Date(baseTime.getTime() + minutesAfter * 60 * 1000).toISOString(),
      actor,
      actorRole,
      eventType,
      details,
      metadata,
    });
  };

  // 1. Application submitted
  addEvent(0, 'System', 'System', 'Application Submitted', 
    `Application ${app.referenceNumber} submitted for ${app.segment} loan of ₹${app.loanAmount.toLocaleString('en-IN')}.`,
    { segment: app.segment, amount: app.loanAmount }
  );

  // 2. AI Assessment generated
  addEvent(2, 'System', 'System', 'AI Assessment Generated',
    `AI Underwriting Assessment generated using ${app.segment} Assessment Framework v2.1. Confidence: 87%.`,
    { confidence: 87, framework: `${app.segment} Assessment Framework v2.1` }
  );

  // 3. Business Rules evaluated
  addEvent(3, 'System', 'System', 'Business Rules Evaluated',
    `Business Rules Engine applied bank lending policy. Case routed to human review.`,
    { autoDecision: false, reason: 'Confidence below auto-approval threshold' }
  );

  // 4. Case opened
  addEvent(45, 'Priya Sharma', 'operational', 'Case Opened',
    `Case opened by Priya Sharma (Retail Credit) for review.`
  );

  // 5. Case reviewed
  addEvent(52, 'Priya Sharma', 'operational', 'Case Reviewed',
    `AI Assessment reviewed. Positive drivers: stable employment, good credit utilization. Risk drivers: recent inquiry.`
  );

  if (hasOverride) {
    // Override path
    addEvent(65, 'Priya Sharma', 'operational', 'Override Applied',
      `Operational User overrode AI recommendation from Review to Approve. Reason: Customer has strong internal relationship history.`,
      { originalRecommendation: 'Review', overriddenTo: 'Approved', reason: 'Strong internal relationship' }
    );

    addEvent(66, 'Priya Sharma', 'operational', 'Decision Made',
      `Decision: Approved (Override). Operational notes recorded.`,
      { decision: 'Approve', override: true }
    );

    addEvent(67, 'System', 'System', 'Learning Signal Captured',
      `Override decision captured as institutional learning signal. Pattern: Strong internal relationship overrides medium confidence Review.`,
      { learningSignalId: `ls_${applicationId}`, patternType: 'Override' }
    );

    addEvent(68, 'System', 'System', 'Final Decision Recorded',
      `Final decision Approved recorded as permanent immutable record.`,
      { finalDecision: 'Approved', immutable: true }
    );
  } else {
    // Standard approval path
    addEvent(65, 'Priya Sharma', 'operational', 'Decision Made',
      `Decision: Approved. Operational notes: Strong credit profile with consistent banking behaviour.`,
      { decision: 'Approve', override: false }
    );

    addEvent(66, 'System', 'System', 'Final Decision Recorded',
      `Final decision Approved recorded as permanent immutable record.`,
      { finalDecision: 'Approved', immutable: true }
    );
  }

  return {
    caseId: applicationId,
    events,
    learningSignalCaptured: hasOverride,
  };
}

// --------------------------------------------
// GENERATE ESCALATION AUDIT TRAIL
// --------------------------------------------
function generateEscalationAuditTrail(applicationId: string): AuditTrail {
  const app = MOCK_APPLICATIONS.find(a => a.id === applicationId);
  if (!app) return { caseId: applicationId, events: [], learningSignalCaptured: false };

  const baseTime = new Date(app.submittedAt);
  const events: AuditEvent[] = [];

  const addEvent = (
    minutesAfter: number,
    actor: string,
    actorRole: AuditEvent['actorRole'],
    eventType: AuditEventType,
    details: string,
    metadata?: Record<string, string | number | boolean>
  ) => {
    events.push({
      id: `evt_${applicationId}_${events.length + 1}`,
      timestamp: new Date(baseTime.getTime() + minutesAfter * 60 * 1000).toISOString(),
      actor,
      actorRole,
      eventType,
      details,
      metadata,
    });
  };

  addEvent(0, 'System', 'System', 'Application Submitted',
    `Application ${app.referenceNumber} submitted.`
  );

  addEvent(2, 'System', 'System', 'AI Assessment Generated',
    `AI Assessment generated. Confidence: 52% (Medium). Recommendation: Review.`,
    { confidence: 52, recommendation: 'Review' }
  );

  addEvent(3, 'System', 'System', 'Business Rules Evaluated',
    `Business Rules Engine: Low confidence case routed to human review.`
  );

  addEvent(30, 'Arjun Mehta', 'operational', 'Case Opened',
    `Case opened by Arjun Mehta (SME Credit).`
  );

  addEvent(45, 'Arjun Mehta', 'operational', 'Case Reviewed',
    `Case reviewed. Policy-sensitive due to loan amount exceeding standard threshold.`
  );

  addEvent(50, 'Arjun Mehta', 'operational', 'Case Escalated',
    `Case escalated to Domain Lead. Reason: Loan amount exceeds operational authority. Policy review required.`,
    { escalationReason: 'Exceeds operational authority', escalatedTo: 'Kavitha Nair' }
  );

  addEvent(180, 'Kavitha Nair', 'domain_lead', 'Domain Lead Review',
    `Domain Lead review initiated. Full AI rationale and supporting intelligence reviewed.`
  );

  addEvent(210, 'Kavitha Nair', 'domain_lead', 'Decision Made',
    `Final decision: Approved (Conditional). Conditions: Collateral documentation required within 30 days.`,
    { decision: 'Conditional', conditions: 'Collateral documentation required' }
  );

  addEvent(211, 'System', 'System', 'Final Decision Recorded',
    `Final decision Conditional Approval recorded as permanent immutable record.`,
    { finalDecision: 'Conditional', immutable: true }
  );

  return {
    caseId: applicationId,
    events,
    learningSignalCaptured: false,
  };
}

// --------------------------------------------
// EXPORT AUDIT TRAILS
// --------------------------------------------
const finalizedApps = MOCK_APPLICATIONS.filter(a => 
  a.status === 'Finalized' || a.status === 'Approved' || a.status === 'Rejected'
);

const escalatedApps = MOCK_APPLICATIONS.filter(a => a.status === 'Escalated');

export const MOCK_AUDIT_TRAILS = new Map<string, AuditTrail>([
  ...finalizedApps.map((app, i) => [
    app.id,
    generateAuditTrail(app.id, i % 3 === 0) // Every 3rd case has an override
  ] as [string, AuditTrail]),
  ...escalatedApps.map(app => [
    app.id,
    generateEscalationAuditTrail(app.id)
  ] as [string, AuditTrail]),
]);

export function getAuditTrail(caseId: string): AuditTrail | undefined {
  return MOCK_AUDIT_TRAILS.get(caseId);
}

export function getFinalizedCases() {
  return MOCK_APPLICATIONS.filter(a => 
    a.status === 'Finalized' || a.status === 'Approved' || a.status === 'Rejected'
  );
}