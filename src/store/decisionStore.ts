import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AIRecommendation,
  AutonomyEnvelope,
  Decision,
  DecisionType,
  FinalDecision,
  LoanSegment,
  OverrideRecord,
  Role,
} from '@/types';
import { MOCK_APPLICATIONS, MOCK_AI_PACKAGES } from '@/lib/mock/applications';
import { routeDecisionForSegment, type RoutingOutcome } from '@/lib/routing';
import { generateId } from '@/lib/utils';

// --------------------------------------------
// DEFAULT AUTONOMY ENVELOPES — single source of truth
// (previously duplicated as local state in AdminConsole)
// --------------------------------------------
const DEFAULT_ENVELOPES: AutonomyEnvelope[] = [
  { segment: 'Retail', maxAutoApproveAmount: 500000, minConfidenceThreshold: 85, requiresHumanReview: false, escalationThreshold: 60 },
  { segment: 'SME', maxAutoApproveAmount: 2000000, minConfidenceThreshold: 90, requiresHumanReview: true, escalationThreshold: 70 },
  { segment: 'Secured', maxAutoApproveAmount: 5000000, minConfidenceThreshold: 80, requiresHumanReview: false, escalationThreshold: 65 },
  { segment: 'Unsecured', maxAutoApproveAmount: 300000, minConfidenceThreshold: 88, requiresHumanReview: false, escalationThreshold: 55 },
];

// --------------------------------------------
// TYPES
// --------------------------------------------
export interface QueueEntry {
  applicationId: string;
  routing: RoutingOutcome;
  status: 'queued' | 'actioned';
  decision?: Decision;
}

export interface StoredOverride extends OverrideRecord {
  id: string;
  applicationId: string;
  decidedBy: string;
  decidedByName: string;
  decidedByRole: Role;
  decidedAt: string;
}

interface DecisionState {
  envelopes: AutonomyEnvelope[];
  queue: Record<string, QueueEntry>;
  overrides: StoredOverride[];
  initialized: boolean;

  // Actions
  ingest: () => void;
  updateEnvelope: (segment: LoanSegment, updates: Partial<AutonomyEnvelope>) => void;
  toggleHumanReview: (segment: LoanSegment) => void;
  recordDecision: (params: {
    applicationId: string;
    decision: DecisionType;
    finalDecision?: FinalDecision;
    notes: string;
    decidedBy: string;
    decidedByName: string;
    decidedByRole: Role;
    escalationReason?: string;
  }) => void;
  resetQueue: () => void;
}

// --------------------------------------------
// HELPERS
// --------------------------------------------
function recommendationToFinal(rec: AIRecommendation): FinalDecision {
  if (rec === 'Approve') return 'Approved';
  if (rec === 'Reject') return 'Rejected';
  return 'Conditional';
}

function routeApplication(applicationId: string, envelopes: AutonomyEnvelope[]): QueueEntry {
  const app = MOCK_APPLICATIONS.find((a) => a.id === applicationId);
  const aiPkg = MOCK_AI_PACKAGES.get(applicationId);

  if (!app || !aiPkg) {
    return { applicationId, routing: 'hitl', status: 'queued' };
  }

  const routing = routeDecisionForSegment(
    {
      confidence: aiPkg.confidence,
      segment: app.segment,
      loanAmount: app.loanAmount,
      recommendation: aiPkg.overallRecommendation,
    },
    envelopes
  );

  if (routing === 'auto') {
    // Straight-through processed — system records the AI's own recommendation
    // as the final decision, no human action required.
    const decision: Decision = {
      id: `dec_${generateId()}`,
      applicationId,
      decidedBy: 'system',
      decidedByName: 'Pinnacle Intelligence Engine',
      decidedByRole: 'admin',
      decidedAt: new Date().toISOString(),
      decision: aiPkg.overallRecommendation === 'Reject' ? 'Reject' : 'Approve',
      finalDecision: recommendationToFinal(aiPkg.overallRecommendation),
      operationalNotes: `Auto-routed: confidence ${aiPkg.confidence}% meets ${app.segment} autonomy envelope thresholds.`,
    };
    return { applicationId, routing, status: 'actioned', decision };
  }

  return { applicationId, routing, status: 'queued' };
}

// --------------------------------------------
// STORE
// --------------------------------------------
export const useDecisionStore = create<DecisionState>()(
  persist(
    (set, get) => ({
      envelopes: DEFAULT_ENVELOPES,
      queue: {},
      overrides: [],
      initialized: false,

      ingest: () => {
        if (get().initialized) return;
        const { envelopes } = get();
        const queue: Record<string, QueueEntry> = {};
        for (const app of MOCK_APPLICATIONS) {
          // Only route applications that are still awaiting a decision in the
          // underlying mock dataset — already-finalized/escalated cases are
          // left to the audit trail rather than re-decided here.
          if (app.status === 'Pending' || app.status === 'In Review') {
            queue[app.id] = routeApplication(app.id, envelopes);
          }
        }
        set({ queue, initialized: true });
      },

      updateEnvelope: (segment, updates) => {
        set((state) => {
          const envelopes = state.envelopes.map((e) =>
            e.segment === segment ? { ...e, ...updates } : e
          );
          // Re-route any not-yet-actioned decisions under the new envelope.
          const queue = { ...state.queue };
          for (const [applicationId, entry] of Object.entries(queue)) {
            if (entry.status !== 'queued') continue;
            const app = MOCK_APPLICATIONS.find((a) => a.id === applicationId);
            if (!app || app.segment !== segment) continue;
            queue[applicationId] = routeApplication(applicationId, envelopes);
          }
          return { envelopes, queue };
        });
      },

      toggleHumanReview: (segment) => {
        const current = get().envelopes.find((e) => e.segment === segment);
        get().updateEnvelope(segment, { requiresHumanReview: !current?.requiresHumanReview });
      },

      recordDecision: ({ applicationId, decision, finalDecision, notes, decidedBy, decidedByName, decidedByRole, escalationReason }) => {
        const aiPkg = MOCK_AI_PACKAGES.get(applicationId);
        const record: Decision = {
          id: `dec_${generateId()}`,
          applicationId,
          decidedBy,
          decidedByName,
          decidedByRole,
          decidedAt: new Date().toISOString(),
          decision,
          finalDecision,
          operationalNotes: notes,
          escalationReason,
        };

        // Detect an override: the human's final decision disagrees with the
        // AI's own recommendation. Captured as an institutional learning signal.
        let override: OverrideRecord | undefined;
        if (finalDecision && aiPkg && decision !== 'Escalate') {
          const aiFinal = recommendationToFinal(aiPkg.overallRecommendation);
          if (aiFinal !== finalDecision) {
            override = {
              originalRecommendation: aiPkg.overallRecommendation,
              overriddenTo: finalDecision,
              reason: notes || 'No reason provided',
              capturedAsLearningSignal: true,
            };
            record.override = override;
          }
        }

        set((state) => {
          const queue = {
            ...state.queue,
            [applicationId]: { applicationId, routing: state.queue[applicationId]?.routing ?? 'hitl', status: 'actioned' as const, decision: record },
          };

          const overrides = override
            ? [
                ...state.overrides,
                {
                  ...override,
                  id: `ovr_${generateId()}`,
                  applicationId,
                  decidedBy,
                  decidedByName,
                  decidedByRole,
                  decidedAt: record.decidedAt,
                } satisfies StoredOverride,
              ]
            : state.overrides;

          return { queue, overrides };
        });
      },

      resetQueue: () => set({ queue: {}, overrides: [], initialized: false }),
    }),
    {
      name: 'pinnacle-decisions',
      partialize: (state) => ({
        envelopes: state.envelopes,
        queue: state.queue,
        overrides: state.overrides,
        initialized: state.initialized,
      }),
    }
  )
);

// --------------------------------------------
// SELECTORS
// --------------------------------------------
export const selectEnvelopes = (state: DecisionState) => state.envelopes;
export const selectQueue = (state: DecisionState) => state.queue;
export const selectOverrides = (state: DecisionState) => state.overrides;

/** Applications still awaiting human review (HITL, not yet actioned). */
export function getPendingHitlApplicationIds(state: DecisionState): string[] {
  return Object.values(state.queue)
    .filter((e) => e.status === 'queued')
    .map((e) => e.applicationId);
}

/** Applications that were auto-routed (straight-through processed). */
export function getAutoRoutedApplicationIds(state: DecisionState): string[] {
  return Object.values(state.queue)
    .filter((e) => e.routing === 'auto')
    .map((e) => e.applicationId);
}
