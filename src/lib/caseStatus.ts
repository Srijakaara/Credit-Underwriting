import type { QueueEntry } from '@/store/decisionStore';
import type { BadgeTone } from '@/components/ui/Badge';
import type { Application } from '@/types';

export type CaseStatus = 'Pending' | 'Escalated' | 'Rejected' | 'Approved' | 'Auto Approved';

/**
 * Derives the case's true status — never the raw mock-application status,
 * which is never mutated for decisions recorded this session (auto-routed or
 * actioned via the Workbench, including escalations). Shared by the Queue and
 * the Workbench so the status badge shown in each always agrees.
 */
export function caseStatusFor(app: Application, entry: QueueEntry | undefined): { label: CaseStatus; tone: BadgeTone } {
  if (entry?.decision?.finalDecision != null) {
    const isAuto = entry.routing === 'auto';
    if (entry.decision.finalDecision === 'Rejected') return { label: 'Rejected', tone: 'critical' };
    return { label: isAuto ? 'Auto Approved' : 'Approved', tone: 'good' };
  }
  if (entry?.decision?.decision === 'Escalate' || app.status === 'Escalated') return { label: 'Escalated', tone: 'warning' };
  if (app.status === 'Auto-Approved') return { label: 'Auto Approved', tone: 'good' };
  if (app.status === 'Auto-Rejected' || app.status === 'Rejected') return { label: 'Rejected', tone: 'critical' };
  if (app.status === 'Approved' || app.status === 'Finalized') return { label: 'Approved', tone: 'good' };
  return { label: 'Pending', tone: 'info' };
}
