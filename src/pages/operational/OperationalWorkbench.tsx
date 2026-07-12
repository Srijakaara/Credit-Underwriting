import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Brain, ChevronDown, ChevronUp, CheckCircle2,
  XCircle, AlertTriangle, User, CreditCard,
  Shield, TrendingUp, Send,
} from 'lucide-react';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';
import { MOCK_APPLICATIONS, MOCK_AI_PACKAGES } from '@/lib/mock/applications';
import { useDecisionStore } from '@/store/decisionStore';
import { useAuthStore } from '@/store/authStore';
import { caseStatusFor } from '@/lib/caseStatus';
import type { FinalDecision } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

// ─── Evidence Section ────────────────────────────────────────────────────────
function EvidenceSection({
  title,
  icon: Icon,
  children,
  defaultOpen = true,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'flex w-full items-center justify-between border-0 bg-[var(--surface-2)] px-5 py-3.5',
          open && 'border-b border-[var(--border)]'
        )}
      >
        <div className="flex items-center gap-2">
          <Icon size={15} className="text-[var(--ink-2)]" />
          <span className="text-[13px] font-semibold uppercase tracking-wide text-[var(--ink-2)]">{title}</span>
        </div>
        {open ? <ChevronUp size={14} className="text-zinc-400" /> : <ChevronDown size={14} className="text-zinc-400" />}
      </button>
      {open && <div className="px-5 py-4">{children}</div>}
    </div>
  );
}

// ─── Data Row ────────────────────────────────────────────────────────────────
function DataRow({ label, value, mono = false }: { label: string; value: string | number; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-[var(--surface-2)] py-2">
      <span className="text-[13px] text-[var(--ink-2)]">{label}</span>
      <span className={cn('text-[13px] font-medium text-[var(--ink)]', mono && 'font-mono')}>{value}</span>
    </div>
  );
}

// ─── Confidence Ring ─────────────────────────────────────────────────────────
function ConfidenceRing({ value }: { value: number }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const progress = (value / 100) * circumference;
  const color = value >= 75 ? '#059669' : value >= 50 ? '#d97706' : '#e11d48';

  return (
    <div className="relative h-[100px] w-[100px] flex-shrink-0">
      <svg width="100" height="100" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={`${progress} ${circumference}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.8s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-xl font-bold" style={{ color }}>
          {value}%
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-wider text-zinc-400">Conf.</span>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function OperationalWorkbench() {
  const { caseId: id } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const [decision, setDecision] = useState<'Approve' | 'Reject' | 'Escalate' | null>(null);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const user = useAuthStore(s => s.user);
  const queue = useDecisionStore(s => s.queue);
  const ingest = useDecisionStore(s => s.ingest);
  const recordDecision = useDecisionStore(s => s.recordDecision);
  useEffect(() => { ingest(); }, [ingest]);

  const app = useMemo(() => {
    const queuedId = Object.values(queue).find(e => e.status === 'queued')?.applicationId;
    const appId = id ?? queuedId;
    return MOCK_APPLICATIONS.find(a => a.id === appId) ?? MOCK_APPLICATIONS[0];
  }, [id, queue]);

  const aiPkg = useMemo(() => MOCK_AI_PACKAGES.get(app.id), [app.id]);
  const entry = queue[app.id];
  // Same status derivation the Queue uses, so the badge shown here always
  // agrees with the badge shown there — and the decision panel is only
  // actionable while that shared status is genuinely still 'Pending'.
  const status = caseStatusFor(app, entry);
  const isActionable = status.label === 'Pending';

  const handleSubmit = () => {
    if (!decision || !user) return;

    const decisionTypeMap: Record<'Approve' | 'Reject' | 'Escalate', 'Approve' | 'Reject' | 'Escalate'> = {
      Approve: 'Approve', Reject: 'Reject', Escalate: 'Escalate',
    };
    const finalDecision: FinalDecision | undefined =
      decision === 'Approve' ? 'Approved' : decision === 'Reject' ? 'Rejected' : undefined;

    recordDecision({
      applicationId: app.id,
      decision: decisionTypeMap[decision],
      finalDecision,
      notes,
      decidedBy: user.id,
      decidedByName: user.name,
      decidedByRole: user.role,
      escalationReason: decision === 'Escalate' ? notes : undefined,
    });

    setSubmitted(true);
    setTimeout(() => navigate('/operational/queue'), 1500);
  };

  if (submitted) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div
          className={cn(
            'flex h-16 w-16 items-center justify-center rounded-full',
            decision === 'Approve' ? 'bg-green-100' : decision === 'Reject' ? 'bg-red-100' : 'bg-violet-100'
          )}
        >
          {decision === 'Approve' ? <CheckCircle2 size={32} className="text-green-600" /> :
           decision === 'Reject' ? <XCircle size={32} className="text-red-600" /> :
           <AlertTriangle size={32} className="text-violet-600" />}
        </div>
        <h2 className="text-xl font-semibold text-[var(--ink)]">Decision Recorded</h2>
        <p className="text-sm text-[var(--ink-2)]">
          Case {decision === 'Approve' ? 'approved' : decision === 'Reject' ? 'rejected' : 'escalated'} — returning to queue
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px]">
      {/* Back + Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/operational/queue')}
          className="mb-4 flex items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] font-medium text-[var(--ink-2)]"
        >
          <ArrowLeft size={14} /> Back to Queue
        </button>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight text-[var(--ink)]">{app.applicant.name}</h1>
            <div className="mt-1.5 flex items-center gap-3">
              <span className="font-mono text-[13px] text-[var(--ink-2)]">{app.referenceNumber}</span>
              <span className="h-[3px] w-[3px] rounded-full bg-zinc-300" />
              <span className="text-[13px] text-[var(--ink-2)]">{app.segment}</span>
              <span className="h-[3px] w-[3px] rounded-full bg-zinc-300" />
              <span className="text-[13px] text-[var(--ink-2)]">Submitted {formatRelativeTime(app.submittedAt)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {app.priority === 'High' && <Badge tone="critical">High Priority</Badge>}
            <Badge tone={status.tone}>{status.label}</Badge>
          </div>
        </div>
      </div>

      {/* Main Layout: 3-column */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1.6fr_1fr]">
        {/* ── LEFT: Applicant Evidence ── */}
        <div className="flex flex-col gap-4">
          <EvidenceSection title="Applicant Profile" icon={User}>
            <DataRow label="Full Name" value={app.applicant.name} />
            <DataRow label="Age" value={`${app.applicant.age} years`} />
            <DataRow label="Occupation" value={app.applicant.occupation} />
            <DataRow label="Annual Income" value={formatCurrency(app.applicant.annualIncome)} mono />
            <DataRow label="City" value={app.applicant.city} />
          </EvidenceSection>

          <EvidenceSection title="Loan Details" icon={CreditCard}>
            <DataRow label="Amount" value={formatCurrency(app.loanAmount)} mono />
            <DataRow label="Purpose" value={app.loanPurpose} />
            <DataRow label="Tenure" value={`${app.loanTenure} months`} />
            <DataRow label="Segment" value={app.segment} />
          </EvidenceSection>

          <EvidenceSection title="Credit Profile" icon={TrendingUp}>
            <DataRow label="Credit Score" value={aiPkg?.supportingIntelligence?.creditHistory?.creditScore ?? '—'} mono />
            <DataRow label="Credit Bureau" value={aiPkg?.supportingIntelligence?.creditHistory?.creditBureau ?? '—'} />
            <DataRow label="Utilization" value={aiPkg?.supportingIntelligence?.creditHistory?.creditUtilization ? `${aiPkg.supportingIntelligence.creditHistory.creditUtilization}%` : '—'} mono />
            <DataRow label="Inquiries (6m)" value={aiPkg?.supportingIntelligence?.creditHistory?.inquiriesLast6Months ?? '—'} />
          </EvidenceSection>
        </div>

        {/* ── CENTRE: AI Assessment Hero ── */}
        <div className="flex flex-col gap-4">
          {/* AI Hero Card */}
          <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-navy-50 p-6">
            {/* AI Header */}
            <div className="mb-5 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-navy-600">
                <Brain size={16} className="text-white" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-violet-600">AI Underwriting Assessment</div>
                <div className="mt-px text-[11px] text-zinc-400">Pinnacle Intelligence Engine v2.1</div>
              </div>
            </div>

            {/* Confidence */}
            <div className="mb-5 flex items-center gap-6">
              <ConfidenceRing value={aiPkg?.confidence ?? 0} />
              <div className="text-[13px] text-[var(--ink-2)]">
                {aiPkg?.confidence && aiPkg.confidence >= 75 ? 'High confidence' :
                 aiPkg?.confidence && aiPkg.confidence >= 50 ? 'Medium confidence' : 'Low confidence'}
              </div>
            </div>

            {/* Executive Summary */}
            {aiPkg?.executiveSummary && (
              <div className="rounded-lg border border-violet-200/40 bg-white/70 p-3.5">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-violet-600">AI Rationale</div>
                <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">{aiPkg.executiveSummary}</p>
              </div>
            )}
          </div>

          {/* Risk Drivers */}
          {aiPkg?.riskDrivers && aiPkg.riskDrivers.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <div className="border-b border-[var(--border)] bg-[var(--surface-2)] px-5 py-3.5">
                <div className="text-xs font-bold uppercase tracking-wide text-[var(--ink-2)]">Risk Factors</div>
              </div>
              <div className="flex flex-col gap-2.5 px-5 py-4">
                {aiPkg.riskDrivers.map((driver: string, i: number) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <div className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-600" />
                    <div className="text-[13px] text-[var(--ink-2)]">{driver}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Positive Drivers */}
          {aiPkg?.positiveDrivers && aiPkg.positiveDrivers.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <div className="border-b border-[var(--border)] bg-[var(--surface-2)] px-5 py-3.5">
                <div className="text-xs font-bold uppercase tracking-wide text-[var(--ink-2)]">Positive Signals</div>
              </div>
              <div className="flex flex-col gap-2.5 px-5 py-4">
                {aiPkg.positiveDrivers.map((driver: string, i: number) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <div className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-green-500" />
                    <div className="text-[13px] text-[var(--ink-2)]">{driver}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT: Decision Panel ── */}
        <div className="flex flex-col gap-4">
          {/* Banking Behaviour */}
          <EvidenceSection title="Banking Behaviour" icon={Shield}>
            <DataRow label="Primary Bank" value={aiPkg?.supportingIntelligence?.bankingBehaviour?.primaryBank ?? '—'} />
            <DataRow label="Account Age" value={aiPkg?.supportingIntelligence?.bankingBehaviour?.accountAge ?? '—'} />
            <DataRow label="Avg Monthly Balance" value={aiPkg?.supportingIntelligence?.bankingBehaviour?.averageMonthlyBalance ? formatCurrency(aiPkg.supportingIntelligence.bankingBehaviour.averageMonthlyBalance) : '—'} mono />
            <DataRow label="Salary Credit" value={aiPkg?.supportingIntelligence?.bankingBehaviour?.salaryCredit ? 'Yes' : 'No'} />
          </EvidenceSection>

          {/* Transaction Intelligence */}
          <EvidenceSection title="Transaction Intelligence" icon={TrendingUp}>
            <DataRow label="Monthly Inflow" value={aiPkg?.supportingIntelligence?.transactionIntelligence?.monthlyInflow ? formatCurrency(aiPkg.supportingIntelligence.transactionIntelligence.monthlyInflow) : '—'} mono />
            <DataRow label="Monthly Outflow" value={aiPkg?.supportingIntelligence?.transactionIntelligence?.monthlyOutflow ? formatCurrency(aiPkg.supportingIntelligence.transactionIntelligence.monthlyOutflow) : '—'} mono />
            <DataRow label="EMI Obligations" value={aiPkg?.supportingIntelligence?.transactionIntelligence?.emiObligations ? formatCurrency(aiPkg.supportingIntelligence.transactionIntelligence.emiObligations) : '—'} mono />
          </EvidenceSection>

          {/* Decision Panel */}
          {isActionable ? (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="mb-4 text-xs font-bold uppercase tracking-wide text-[var(--ink-2)]">Your Decision</div>

              {/* Decision Buttons */}
              <div className="mb-4 flex flex-col gap-2">
                <button
                  onClick={() => setDecision('Approve')}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-lg border-2 p-3 text-sm font-semibold transition-colors',
                    decision === 'Approve' ? 'border-green-600 bg-green-100 text-green-600' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
                  )}
                >
                  <CheckCircle2 size={16} />
                  Approve
                </button>
                <button
                  onClick={() => setDecision('Reject')}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-lg border-2 p-3 text-sm font-semibold transition-colors',
                    decision === 'Reject' ? 'border-red-600 bg-red-100 text-red-600' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
                  )}
                >
                  <XCircle size={16} />
                  Reject
                </button>
                <button
                  onClick={() => setDecision('Escalate')}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-lg border-2 p-3 text-sm font-semibold transition-colors',
                    decision === 'Escalate' ? 'border-violet-600 bg-violet-100 text-violet-600' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
                  )}
                >
                  <AlertTriangle size={16} />
                  Escalate
                </button>
              </div>

              {/* Notes */}
              <div className="mb-4">
                <label className="mb-2 block text-xs font-semibold text-[var(--ink-2)]">Decision Notes</label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Add reasoning, conditions, or observations..."
                  rows={4}
                  className="w-full resize-y rounded-lg border border-[var(--border)] px-3 py-2.5 font-sans text-[13px] leading-relaxed text-[var(--ink)] outline-none"
                />
              </div>

              {/* Submit */}
              <Button
                onClick={handleSubmit}
                disabled={!decision}
                variant="accent"
                className="w-full"
              >
                <Send size={15} />
                Submit Decision
              </Button>

              {!decision && (
                <p className="mt-2 text-center text-xs text-zinc-400">Select a decision above to continue</p>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="mb-4 text-xs font-bold uppercase tracking-wide text-[var(--ink-2)]">Decision</div>
              {entry?.routing === 'auto' && entry.status === 'actioned' ? (
                <>
                  <div className="flex items-center gap-2 rounded-lg border-2 border-navy-600 bg-navy-100 p-3 text-sm font-semibold text-navy-700">
                    <Send size={16} />
                    Auto-Routed — {entry.decision?.finalDecision ?? 'Processed'}
                  </div>
                  <p className="mt-3 text-xs text-zinc-400">
                    This case met the {app.segment} autonomy envelope thresholds and was straight-through processed
                    without human review.
                  </p>
                </>
              ) : (
                (() => {
                  // Reuse the same status shown in the header badge (and in the
                  // Queue) rather than re-deriving it, so the two never disagree.
                  const label = status.label;
                  const isApproved = label === 'Approved' || label === 'Auto Approved';
                  const isRejected = label === 'Rejected';
                  return (
                    <>
                      <div
                        className={cn(
                          'flex items-center gap-2 rounded-lg border-2 p-3 text-sm font-semibold',
                          isApproved ? 'border-green-600 bg-green-100 text-green-600' :
                          isRejected ? 'border-red-600 bg-red-100 text-red-600' :
                          'border-violet-600 bg-violet-100 text-violet-600'
                        )}
                      >
                        {isApproved ? <CheckCircle2 size={16} /> :
                         isRejected ? <XCircle size={16} /> :
                         <AlertTriangle size={16} />}
                        Case {label}
                      </div>
                      <p className="mt-3 text-xs text-zinc-400">
                        {label === 'Escalated'
                          ? 'This case has been escalated to a domain lead for expert review.'
                          : 'This case has already been decided and is read-only.'}
                      </p>
                    </>
                  );
                })()
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
