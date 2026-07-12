import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Search, Filter, FileSearch } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { MOCK_APPLICATIONS, MOCK_AI_PACKAGES } from '@/lib/mock/applications';
import { getAuditTrail } from '@/lib/mock/auditTrail';
import { useDecisionStore, type QueueEntry } from '@/store/decisionStore';
import { Card } from '@/components/ui/Card';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Application } from '@/types';

// Derives a clean, final decision label — never the raw mock-application
// status, which for session-decided cases (auto-routed or actioned via the
// Workbench) is never mutated and can still read "Pending" / "In Review".
function decisionFor(app: Application, entry: QueueEntry | undefined): { label: string; tone: BadgeTone } {
  if (entry?.decision?.finalDecision) {
    const isAuto = entry.routing === 'auto';
    if (entry.decision.finalDecision === 'Rejected') return { label: isAuto ? 'Auto-Rejected' : 'Rejected', tone: 'critical' };
    return { label: isAuto ? 'Auto-Approved' : 'Approved', tone: 'good' };
  }
  if (app.status === 'Auto-Approved') return { label: 'Auto-Approved', tone: 'good' };
  if (app.status === 'Auto-Rejected') return { label: 'Auto-Rejected', tone: 'critical' };
  if (app.status === 'Rejected') return { label: 'Rejected', tone: 'critical' };
  // 'Approved' and 'Finalized' both mean approved-and-complete.
  return { label: 'Approved', tone: 'good' };
}

export function AuditorConsole() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'Approved' | 'Rejected'>('all');

  const queue = useDecisionStore(s => s.queue);
  // Only decisions with a recorded finalDecision are truly complete — an
  // "actioned" escalation has no finalDecision and is still awaiting the
  // domain lead, so it must not count as decided here.
  const actionedInSession = useMemo(
    () => new Set(
      Object.values(queue)
        .filter(e => e.status === 'actioned' && e.decision?.finalDecision != null)
        .map(e => e.applicationId)
    ),
    [queue]
  );

  // Auditor scope is decided cases only. Escalated is deliberately excluded —
  // it means the case is awaiting domain-lead review, not yet a final decision.
  const finalized = useMemo(() => {
    let items = MOCK_APPLICATIONS.filter(a =>
      a.status === 'Approved' || a.status === 'Rejected' ||
      a.status === 'Finalized' ||
      a.status === 'Auto-Approved' || a.status === 'Auto-Rejected' ||
      actionedInSession.has(a.id)
    );

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      items = items.filter(a =>
        a.applicant.name.toLowerCase().includes(term) ||
        a.referenceNumber.toLowerCase().includes(term)
      );
    }

    if (filterStatus !== 'all') {
      items = items.filter(a => decisionFor(a, queue[a.id]).label.includes(filterStatus));
    }

    return items;
  }, [searchTerm, filterStatus, actionedInSession, queue]);

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-600">
          <Shield size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-[var(--ink)]">Audit Console</h1>
          <p className="mt-0.5 text-sm text-[var(--ink-2)]">Governance, compliance and decision audit trail</p>
        </div>
      </div>

      {/* Controls */}
      <Card className="mb-6 flex items-center gap-3 p-4">
        <div className="flex flex-1 items-center gap-2 border-r border-[var(--border)] pr-3">
          <Search size={16} className="text-zinc-400" />
          <input
            type="text"
            placeholder="Search by applicant or reference..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="flex-1 border-none bg-transparent text-sm text-[var(--ink)] outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-zinc-400" />
          <select
            value={filterStatus}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onChange={e => setFilterStatus(e.target.value as any)}
            className="cursor-pointer border-none bg-transparent text-sm font-medium text-[var(--ink-2)] outline-none"
          >
            <option value="all">All Decisions</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </Card>

      {/* Audit Table */}
      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Segment</th>
              <th className="px-4 py-3">Decision</th>
              <th className="px-4 py-3">AI Confidence</th>
              <th className="px-4 py-3">Audit</th>
            </tr>
          </thead>
          <tbody>
            {finalized.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm font-medium text-[var(--ink-muted)]">
                  No finalized cases
                </td>
              </tr>
            ) : (
              finalized.map((app) => {
                const aiPkg = MOCK_AI_PACKAGES.get(app.id);
                const trail = getAuditTrail(app.id);
                const hasLearning = trail?.learningSignalCaptured;
                const decision = decisionFor(app, queue[app.id]);

                return (
                  <tr
                    key={app.id}
                    onClick={() => navigate(`/auditor/replay/${app.id}`)}
                    className="cursor-pointer border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)]"
                  >
                    <td className="px-4 py-3">
                      <div className="text-sm font-semibold text-[var(--ink)]">{app.applicant.name}</div>
                      <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{app.referenceNumber}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-sm font-semibold text-[var(--ink)]">
                      {formatCurrency(app.loanAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone="neutral">{app.segment}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={decision.tone}>{decision.label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {aiPkg?.confidence != null ? (
                        <div className="flex items-center gap-1.5">
                          <div className="h-1 w-12 overflow-hidden rounded-full bg-[var(--surface-2)]">
                            <div className="h-full rounded-full bg-navy-500" style={{ width: `${aiPkg.confidence}%` }} />
                          </div>
                          <span className="font-mono text-[11px] text-[var(--ink-muted)]">{aiPkg.confidence}%</span>
                        </div>
                      ) : (
                        <span className="text-xs text-[var(--ink-muted)]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); navigate(`/auditor/replay/${app.id}`); }}
                        >
                          <FileSearch size={13} />
                          Replay
                        </Button>
                        {hasLearning && (
                          <span title="Learning signal captured" className="h-2 w-2 rounded-full bg-purple-500" />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
