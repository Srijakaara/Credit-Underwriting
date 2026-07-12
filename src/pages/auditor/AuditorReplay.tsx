import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Activity, Search, Download } from 'lucide-react';
import { MOCK_APPLICATIONS, getAIDecisionPackage } from '@/lib/mock/applications';
import { useDecisionStore } from '@/store/decisionStore';
import { formatCurrency, cn } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Application, LoanSegment } from '@/types';

// ── Replayable case list — combines already-completed mock applications with
// this session's decision-store activity (auto-routed + HITL-decided). ──────

interface ReplayCase {
  id: string;
  app: Application;
  outcome: 'Auto Approved' | 'Approved' | 'Rejected';
  decidedAt: string;
  isAuto: boolean;
}

const outcomeTone: Record<ReplayCase['outcome'], BadgeTone> = {
  'Auto Approved': 'good',
  Approved: 'good',
  Rejected: 'critical',
};

function hashToRange(seed: string, min: number, max: number): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return min + (h % (max - min + 1));
}

// PRD Section 10 — the 5 POC in-scope systems that feed a decision.
const SOURCE_SYSTEMS = ['Finacle Core Banking', 'Account Aggregator Framework', 'Credit Bureau (CIBIL/Experian/CRIF)', 'Hunter Fraud', 'Loan Origination System'];

function sourceSystemFor(id: string): string {
  return SOURCE_SYSTEMS[hashToRange(id, 0, SOURCE_SYSTEMS.length - 1)];
}

function valueBandFor(loanAmount: number): 'Low' | 'Medium' | 'High' {
  if (loanAmount < 300000) return 'Low';
  if (loanAmount < 2000000) return 'Medium';
  return 'High';
}

export function AuditorReplay() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const queue = useDecisionStore((s) => s.queue);

  const replayCases = useMemo<ReplayCase[]>(() => {
    const cases: ReplayCase[] = [];
    for (const app of MOCK_APPLICATIONS) {
      const entry = queue[app.id];
      // Only a recorded finalDecision means the case is truly decided — an
      // "actioned" escalation has no finalDecision and is still awaiting the
      // domain lead, so it's excluded from the replayable (completed) set.
      if (entry?.status === 'actioned' && entry.decision?.finalDecision != null) {
        const isAuto = entry.routing === 'auto';
        cases.push({
          id: app.id,
          app,
          outcome: entry.decision.finalDecision === 'Rejected' ? 'Rejected' : isAuto ? 'Auto Approved' : 'Approved',
          decidedAt: entry.decision.decidedAt,
          isAuto,
        });
        continue;
      }
      if ((app.status === 'Approved' || app.status === 'Rejected' || app.status === 'Finalized') && app.decisionAt) {
        cases.push({
          id: app.id,
          app,
          outcome: app.status === 'Rejected' ? 'Rejected' : 'Approved',
          decidedAt: app.decisionAt,
          isAuto: false,
        });
      }
    }
    return cases.sort((a, b) => new Date(b.decidedAt).getTime() - new Date(a.decidedAt).getTime());
  }, [queue]);

  const filteredCases = useMemo(() => {
    if (!search.trim()) return replayCases;
    const term = search.toLowerCase();
    return replayCases.filter(
      (c) => c.app.referenceNumber.toLowerCase().includes(term) || c.app.applicant.name.toLowerCase().includes(term)
    );
  }, [replayCases, search]);

  const activeCase = (caseId ? replayCases.find((c) => c.id === caseId || c.app.referenceNumber === caseId) : null)
    ?? replayCases[0];

  const app: Application = activeCase?.app ?? MOCK_APPLICATIONS[0];
  const aiPkg = getAIDecisionPackage(app.id);
  const outcome = activeCase?.outcome ?? 'Approved';
  const decidedAt = activeCase?.decidedAt ?? app.decisionAt ?? app.submittedAt;
  const isAuto = activeCase?.isAuto ?? false;

  const decidedByLabel = isAuto
    ? `AI (${hashToRange(app.id, 2, 45)} min)`
    : app.assignedTo
      ? `${app.applicant.existingCustomer ? 'Domain Lead' : 'Loan Officer'} (${Math.max(1, Math.round((new Date(decidedAt).getTime() - new Date(app.submittedAt).getTime()) / 3600000))} hrs)`
      : 'Loan Officer';

  const proposedAction =
    aiPkg?.overallRecommendation === 'Reject'
      ? 'Decline loan application'
      : aiPkg?.overallRecommendation === 'Review'
        ? 'Route to human review queue'
        : 'Approve loan disbursement';

  const segmentPillar: Record<LoanSegment, string> = {
    Retail: 'Multi-Signal Scoring',
    SME: 'Segment-Specific Models',
    Secured: 'Segment-Specific Models',
    Unsecured: 'Multi-Signal Scoring',
  };

  return (
    <div className="-m-6 flex h-[calc(100vh-0px)] min-h-screen flex-col bg-[var(--bg)]">
      {/* ── Page Header ── */}
      <div className="flex items-center gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-6 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50">
          <Activity size={18} className="text-navy-600" />
        </div>
        <div>
          <h1 className="text-base font-semibold text-[var(--ink)]">Replay</h1>
          <p className="text-xs text-[var(--ink-muted)]">Historical, immutable decisions — nothing here can act on a live case</p>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Left: case list ── */}
        <div className="flex w-[300px] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)]">
          <div className="border-b border-[var(--border)] p-3.5">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by case ID or customer..."
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 pl-9 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-navy-500"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredCases.map((c) => {
              const isActive = c.id === app.id;
              return (
                <button
                  key={c.id}
                  onClick={() => navigate(`/auditor/replay/${c.id}`)}
                  className={cn(
                    'block w-full border-b border-[var(--border)] px-4 py-3.5 text-left transition-colors hover:bg-[var(--surface-2)]',
                    isActive && 'border-l-2 border-l-navy-600 bg-navy-50'
                  )}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold text-[var(--ink)]">{c.app.referenceNumber}</span>
                    <Badge tone={outcomeTone[c.outcome]} className="uppercase">{c.outcome}</Badge>
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    {c.app.applicant.name} · {c.app.loanPurpose}
                  </div>
                  <div className="mt-0.5 text-[10px] text-zinc-400">
                    {new Date(c.decidedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                  </div>
                </button>
              );
            })}
            {filteredCases.length === 0 && (
              <div className="px-4 py-8 text-center text-xs text-[var(--ink-muted)]">No matching cases</div>
            )}
          </div>
        </div>

        {/* ── Right: decision reconstruction ── */}
        <div className="flex-1 overflow-y-auto p-6">
          <Card className="mb-5 p-6">
            <div className="mb-5 flex items-start justify-between">
              <div className="text-sm font-bold uppercase tracking-wide text-[var(--ink)]">
                {app.referenceNumber} — Decision Reconstruction
              </div>
              <Badge tone={outcomeTone[outcome]} className="uppercase">{outcome}</Badge>
            </div>

            <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
              <div>
                <div className="mb-1 text-[11px] text-[var(--ink-muted)]">Customer</div>
                <div className="text-sm font-semibold text-[var(--ink)]">
                  {app.applicant.name} ({app.applicant.id.replace('cust_', 'CUST-').toUpperCase()})
                </div>
              </div>
              <div>
                <div className="mb-1 text-[11px] text-[var(--ink-muted)]">Intent</div>
                <div className="text-sm font-semibold text-[var(--ink)]">{app.loanPurpose}</div>
              </div>
              <div>
                <div className="mb-1 text-[11px] text-[var(--ink-muted)]">Source</div>
                <div className="text-sm font-semibold text-[var(--ink)]">{sourceSystemFor(app.id)}</div>
              </div>
              <div>
                <div className="mb-1 text-[11px] text-[var(--ink-muted)]">Value Band</div>
                <div className="text-sm font-semibold text-[var(--ink)]">{valueBandFor(app.loanAmount)} ({formatCurrency(app.loanAmount)})</div>
              </div>
              <div>
                <div className="mb-1 text-[11px] text-[var(--ink-muted)]">Decided At</div>
                <div className="text-sm font-semibold text-[var(--ink)]">
                  {new Date(decidedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                </div>
              </div>
              <div>
                <div className="mb-1 text-[11px] text-[var(--ink-muted)]">Decided By</div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink)]">
                  {isAuto && <span className="text-navy-600">🤖</span>}
                  {decidedByLabel}
                </div>
              </div>
            </div>
          </Card>

          <div className="mb-3 text-xs font-bold uppercase tracking-wide text-[var(--ink-muted)]">Decision Packages at Time of Decision</div>

          <Card className="mb-5 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-navy-600">🤖</span>
                <span className="text-sm font-semibold text-[var(--ink)]">{segmentPillar[app.segment]} Package</span>
                <Badge tone="neutral">v{aiPkg?.version ?? '2.1.3'}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-green-700">{aiPkg?.confidence ?? 96}% AI Confidence</span>
                <div className="h-2 w-24 overflow-hidden rounded-full bg-[var(--surface-2)]">
                  <div className="h-full rounded-full bg-green-600" style={{ width: `${aiPkg?.confidence ?? 96}%` }} />
                </div>
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-4">
              <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">Rationale (as recorded)</div>
              <p className="mb-4 text-sm leading-relaxed text-[var(--ink-2)]">{aiPkg?.executiveSummary ?? 'AI assessment on record for this decision.'}</p>

              <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">Proposed Action</div>
              <div className="text-sm font-semibold text-navy-600">{proposedAction}</div>
            </div>
          </Card>

          <Button variant="outline" size="md">
            <Download size={14} />
            Export Evidence Pack
          </Button>
        </div>
      </div>
    </div>
  );
}
