import type { AIRecommendation, AutonomyEnvelope, LoanSegment } from '@/types';

// --------------------------------------------
// CONFIDENCE-BASED ROUTING
// --------------------------------------------
// Pure function: given an AI decision's confidence/segment/value-band and the
// current AutonomyEnvelope config (editable in Admin Console), decide whether
// the case can be straight-through processed ("auto") or must be routed to a
// human reviewer ("hitl" — human-in-the-loop).
// --------------------------------------------

export type RoutingOutcome = 'auto' | 'hitl';

export interface RoutingInput {
  confidence: number; // 0-100
  segment: LoanSegment;
  loanAmount: number;
  recommendation: AIRecommendation;
}

/**
 * Determine the routing outcome for a single AI decision.
 * Auto-routing requires ALL of:
 *  - the segment's envelope does not mandate human review
 *  - the AI recommendation is a clear Approve or Reject (never "Review")
 *  - confidence meets or exceeds the segment's minimum confidence threshold
 *  - loan amount is within the segment's max auto-approve amount
 *  - confidence is above the escalation threshold (below it, always escalate)
 * Anything else is routed to human-in-the-loop (HITL) review.
 */
export function routeDecision(input: RoutingInput, envelope: AutonomyEnvelope): RoutingOutcome {
  if (envelope.requiresHumanReview) return 'hitl';
  if (input.recommendation === 'Review') return 'hitl';
  if (input.confidence < envelope.minConfidenceThreshold) return 'hitl';
  if (input.confidence < envelope.escalationThreshold) return 'hitl';
  if (input.loanAmount > envelope.maxAutoApproveAmount) return 'hitl';
  return 'auto';
}

/**
 * Convenience helper — look up the envelope for a segment and route.
 * Falls back to 'hitl' (safe default) if no envelope is configured for the segment.
 */
export function routeDecisionForSegment(
  input: RoutingInput,
  envelopes: AutonomyEnvelope[]
): RoutingOutcome {
  const envelope = envelopes.find((e) => e.segment === input.segment);
  if (!envelope) return 'hitl';
  return routeDecision(input, envelope);
}
