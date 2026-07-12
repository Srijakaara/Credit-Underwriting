import { useEffect, useMemo, useRef, useState } from 'react';
import { Timer, PackageCheck, UserCheck } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MOCK_APPLICATIONS } from '@/lib/mock/applications';
import { useDecisionStore } from '@/store/decisionStore';
import { caseStatusFor, type CaseStatus } from '@/lib/caseStatus';
import type { LoanSegment } from '@/types';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge, type BadgeTone } from '@/components/ui/Badge';

// ── Mock data ──────────────────────────────────────────────────────────────

const total = MOCK_APPLICATIONS.length;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const s = (a: any) => a.status as string;
const approved = MOCK_APPLICATIONS.filter((a) => s(a) === 'approved' || s(a) === 'finalized').length;
const approvalRate = total > 0 ? Math.round((approved / total) * 100) : 68;

// Primary PRD business KPIs — FR-P15 / AC-1 through AC-5.
// Baseline → POC target per the PRD, with a realistic "current" value trending
// between the two to show progress partway through the 10-week POC.
const PRIMARY_KPIS = [
  {
    label: 'Retail Underwriting TAT',
    icon: '⏱️',
    baseline: '48 hrs',
    current: '6.5 hrs',
    target: '15 min',
    baselineNum: 48,
    currentNum: 6.5,
    unit: 'hrs',
    color: '#2563eb',
    trend: 'from 48 hrs baseline',
    pillar: 'Segment-Specific Models',
    pillarNote: 'Retail-tuned turnaround, monitored separately from SME/Secured/Unsecured',
  },
  {
    label: 'SME Underwriting TAT',
    icon: '🏢',
    baseline: '7 days',
    current: '4.1 days',
    target: '2 days',
    baselineNum: 7,
    currentNum: 4.1,
    unit: 'days',
    color: '#f59e0b',
    trend: 'from 7 days baseline',
    pillar: 'Segment-Specific Models',
    pillarNote: 'SME-tuned turnaround, monitored separately from Retail/Secured/Unsecured',
  },
  {
    label: 'Retail NPA Rate',
    icon: '📉',
    baseline: '2.8%',
    current: '1.9%',
    target: 'n/a',
    baselineNum: 2.8,
    currentNum: 1.9,
    unit: '%',
    color: '#059669',
    trend: 'from 2.8% baseline',
    pillar: 'Compounding Risk Memory',
    pillarNote: 'Every decision and outcome enriches the model — compounding automation over time',
  },
  {
    label: 'Approval Rate (Eligible)',
    icon: '✅',
    baseline: `${approvalRate || 68}%`,
    current: `${(approvalRate || 68) + 7}%`,
    target: `+12pp`,
    baselineNum: approvalRate || 68,
    currentNum: (approvalRate || 68) + 7,
    unit: '%',
    color: '#7c3aed',
    trend: 'Target: +12pp by W10',
    pillar: 'Explainable Decisioning',
    pillarNote: 'Rationale + key-factor contribution — RBI fair-practice compliant, audit-ready trust',
  },
  {
    label: 'Fraud Loss / ₹ Cr Disbursed',
    icon: '🛡️',
    baseline: '₹4.20L',
    current: '₹3.44L',
    target: '−30%',
    baselineNum: 4.20,
    currentNum: 3.44,
    unit: '₹L',
    color: '#dc2626',
    trend: 'from ₹4.20L baseline',
    pillar: 'Multi-Signal Scoring',
    pillarNote: 'Bureau + Account-Aggregator + behavioural + alt-data blended into one risk model',
  },
];

// ── Weekly trend per KPI, following the PRD's Section 14 rollout plan
// (shadow → HITL console → production-band cutover) and the Approach doc's
// demo-storyboard beat: "a chart of model/system quality improving week-by-week
// as Memory accumulates."
const ROLLOUT_FRACTION_BY_WEEK = [0, 0, 0, 0, 0.15, 0.28, 0.45, 0.68, 0.88, 1.0];

function buildKpiSeries(baselineNum: number, currentNum: number) {
  return ROLLOUT_FRACTION_BY_WEEK.map((fraction, i) => ({
    week: `W${i + 1}`,
    value: Number((baselineNum + (currentNum - baselineNum) * fraction).toFixed(2)),
  }));
}

// Live portfolio breakdown — uses the same status derivation as the Queue and
// Workbench (caseStatusFor), so a case approved/rejected/escalated this
// session via a Workbench is reflected here too, not just the static mock
// dataset's original status.
const STATUS_ORDER: CaseStatus[] = ['Pending', 'Escalated', 'Approved', 'Auto Approved', 'Rejected'];

function buildStatusBreakdown(queue: ReturnType<typeof useDecisionStore.getState>['queue']) {
  const counts = new Map<CaseStatus, number>(STATUS_ORDER.map((label) => [label, 0]));
  for (const app of MOCK_APPLICATIONS) {
    const { label } = caseStatusFor(app, queue[app.id]);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return STATUS_ORDER.map((label) => ({ label, count: counts.get(label) ?? 0 }));
}

// ── Operator Hours Saved by AI — derived from real application records ─────
// Manual (no-AI) baseline turnaround per segment, drawn from the PRD/Approach
// baselines (Retail 48h, SME 7d) with reasonable analogues for Secured/Unsecured.
const MANUAL_BASELINE_MINUTES: Record<LoanSegment, number> = {
  Retail: 48 * 60,
  SME: 7 * 24 * 60,
  Secured: 72 * 60,
  Unsecured: 24 * 60,
};

function hashToRange(seed: string, min: number, max: number): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return min + (h % (max - min + 1));
}

function formatDuration(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m}m`;
  const hours = Math.floor(m / 60);
  if (hours < 24) {
    const rem = m % 60;
    return rem > 0 ? `${hours}h ${rem}m` : `${hours}h`;
  }
  const days = Math.floor(hours / 24);
  const remH = hours % 24;
  return `${days}d ${remH}h`;
}

interface CompletedCase {
  id: string;
  customer: string;
  intent: string;
  completedAt: string;
  outcome: 'Auto Approved' | 'Approved' | 'Rejected';
  involvement: 'auto' | 'assisted';
  aiMinutes: number;
  baselineMinutes: number;
  hoursSaved: number;
}

function buildCompletedCases(
  queue: ReturnType<typeof useDecisionStore.getState>['queue']
): CompletedCase[] {
  const cases: CompletedCase[] = [];

  for (const app of MOCK_APPLICATIONS) {
    const baselineMinutes = MANUAL_BASELINE_MINUTES[app.segment];
    const entry = queue[app.id];

    if (entry?.status === 'actioned' && entry.decision) {
      // Actioned through this session's decision store (auto-routed or HITL-decided).
      const isAuto = entry.routing === 'auto';
      const aiMinutes = isAuto
        ? hashToRange(app.id, 2, 45)
        : Math.max(1, Math.round((new Date(entry.decision.decidedAt).getTime() - new Date(app.submittedAt).getTime()) / 60000));
      const outcome: CompletedCase['outcome'] =
        entry.decision.finalDecision === 'Rejected' ? 'Rejected' : isAuto ? 'Auto Approved' : 'Approved';
      cases.push({
        id: app.id,
        customer: app.applicant.name,
        intent: app.loanPurpose.toLowerCase(),
        completedAt: entry.decision.decidedAt,
        outcome,
        involvement: isAuto ? 'auto' : 'assisted',
        aiMinutes,
        baselineMinutes,
        hoursSaved: Math.max(0, (baselineMinutes - aiMinutes) / 60),
      });
      continue;
    }

    // Already-completed cases from the underlying mock dataset (human + AI assisted).
    if ((app.status === 'Approved' || app.status === 'Rejected' || app.status === 'Finalized') && app.decisionAt) {
      const aiMinutes = Math.max(1, Math.round((new Date(app.decisionAt).getTime() - new Date(app.submittedAt).getTime()) / 60000));
      cases.push({
        id: app.id,
        customer: app.applicant.name,
        intent: app.loanPurpose.toLowerCase(),
        completedAt: app.decisionAt,
        outcome: app.status === 'Rejected' ? 'Rejected' : 'Approved',
        involvement: 'assisted',
        aiMinutes,
        baselineMinutes,
        hoursSaved: Math.max(0, (baselineMinutes - aiMinutes) / 60),
      });
    }
  }

  return cases.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
}

const completedOutcomeTone: Record<CompletedCase['outcome'], BadgeTone> = {
  'Auto Approved': 'info',
  Approved: 'good',
  Rejected: 'critical',
};

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-sm font-semibold text-[var(--ink)]">{title}</h2>
      {subtitle && <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{subtitle}</p>}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────

export function ExecutiveDashboard() {
  const queue = useDecisionStore((s) => s.queue);
  const ingest = useDecisionStore((s) => s.ingest);
  useEffect(() => { ingest(); }, [ingest]);

  const completedCases = useMemo(() => buildCompletedCases(queue), [queue]);
  const statusBreakdown = useMemo(() => buildStatusBreakdown(queue), [queue]);
  const autoResolved = completedCases.filter((c) => c.involvement === 'auto');
  const assistedReview = completedCases.filter((c) => c.involvement === 'assisted');
  const autoHours = autoResolved.reduce((sum, c) => sum + c.hoursSaved, 0);
  const assistedHours = assistedReview.reduce((sum, c) => sum + c.hoursSaved, 0);
  const totalHoursSaved = autoHours + assistedHours;
  const workingDaysFreed = Math.round(totalHoursSaved / 8);

  const kpiChartRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [highlightedChart, setHighlightedChart] = useState<number | null>(null);
  const highlightTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  function goToChart(i: number) {
    kpiChartRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (highlightTimeout.current) clearTimeout(highlightTimeout.current);
    setHighlightedChart(i);
    highlightTimeout.current = setTimeout(() => setHighlightedChart(null), 1600);
  }

  return (
    <div>
      {/* ── Page Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-6 py-6 -mx-6 -mt-6 mb-6">
        <div>
          <h1 className="text-xl font-semibold text-[var(--ink)]">Business Executive Dashboard</h1>
          <p className="mt-1 text-sm text-[var(--ink-2)]">
            Portfolio intelligence · Last updated: {new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      {/* ── POC Goals (PRD Section 4.1 / Approach Section 3.2) ── */}
      <SectionTitle
        title="POC Goals"
        subtitle="Baseline → POC target · FR-P15 (AC-1 – AC-5), tracked against the 10-week POC"
      />
      <div className="mb-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {PRIMARY_KPIS.map((kpi, i) => (
          <Card
            key={kpi.label}
            onClick={() => goToChart(i)}
            title={`View ${kpi.label} trend chart`}
            className="cursor-pointer p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-navy-300 hover:shadow-md hover:ring-1 hover:ring-navy-200 active:translate-y-0"
          >
            <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">{kpi.label}</div>
            <div className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--ink)]">{kpi.current}</div>
            <div className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-green-700">
              <span>↗</span>
              <span>{kpi.trend}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* ── Operator Hours Saved by AI ── */}
      <Card className="mb-5 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Timer size={16} className="text-navy-600" />
            <span className="text-sm font-semibold text-[var(--ink)]">Operator Hours Saved by AI</span>
          </div>
          <Badge tone="good">● Accumulating daily</Badge>
        </div>

        <div className="mb-5">
          <span className="text-3xl font-extrabold tracking-tight text-[var(--ink)]">{totalHoursSaved.toFixed(1)}</span>
          <span className="ml-1 text-sm font-medium text-[var(--ink-muted)]">h</span>
          <span className="ml-2 text-sm text-[var(--ink-muted)]">saved this period</span>
          <div className="mt-1 text-xs font-medium text-navy-600">≈ {workingDaysFreed} working days freed from manual ops</div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-navy-100 bg-navy-50 p-4">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-navy-700">
              <PackageCheck size={13} /> AI Auto-Resolved
            </div>
            <div className="text-xl font-extrabold text-[var(--ink)]">{autoHours.toFixed(1)}<span className="text-sm font-medium text-[var(--ink-muted)]"> h</span></div>
            <div className="mt-1 text-xs text-[var(--ink-2)]">{autoResolved.length} case{autoResolved.length === 1 ? '' : 's'} — zero ops involvement</div>
            <div className="mt-0.5 text-[11px] font-medium text-navy-600">AI handled end-to-end, no human touch needed</div>
          </div>
          <div className="rounded-lg border border-green-100 bg-green-50 p-4">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-green-700">
              <UserCheck size={13} /> AI-Assisted Review
            </div>
            <div className="text-xl font-extrabold text-[var(--ink)]">{assistedHours.toFixed(1)}<span className="text-sm font-medium text-[var(--ink-muted)]"> h</span></div>
            <div className="mt-1 text-xs text-[var(--ink-2)]">{assistedReview.length} case{assistedReview.length === 1 ? '' : 's'} — AI prepped, ops signed off</div>
            <div className="mt-0.5 text-[11px] font-medium text-green-700">Research &amp; checks done by AI, human gave final call</div>
          </div>
        </div>
      </Card>

      {/* ── Recently Completed Cases ── */}
      <Card className="mb-5">
        <CardContent>
          <SectionTitle
            title="Recently Completed Cases"
            subtitle="Approved, Auto Approved & Rejected — tagged by AI vs. manual completion and time to complete."
          />
          <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
                  {['Customer', 'Intent', 'Completed', 'Status', 'AI / Manual · Time'].map((h) => (
                    <th key={h} className="whitespace-nowrap px-4 py-3 text-[10px] font-bold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {completedCases.slice(0, 10).map((c) => (
                  <tr key={c.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)]">
                    <td className="px-4 py-3 text-xs font-semibold text-[var(--ink)]">{c.customer}</td>
                    <td className="px-4 py-3 text-xs text-[var(--ink-muted)]">{c.intent}</td>
                    <td className="px-4 py-3 text-[11px] text-zinc-400">
                      {new Date(c.completedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                    </td>
                    <td className="px-4 py-3"><Badge tone={completedOutcomeTone[c.outcome]}>{c.outcome}</Badge></td>
                    <td className="px-4 py-3">
                      {c.involvement === 'auto' ? (
                        <Badge tone="info">AI · {formatDuration(c.aiMinutes)}</Badge>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5">
                            <Badge tone="info">With AI · {formatDuration(c.aiMinutes)}</Badge>
                            <Badge tone="neutral">Without AI · {formatDuration(c.baselineMinutes)}</Badge>
                          </div>
                          <span className="text-[11px] font-medium text-green-700">Saved {formatDuration(c.baselineMinutes - c.aiMinutes)}</span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* ── Pillar Value Capture Trends (PRD/Approach doc KPIs, one chart per metric) ── */}
      <SectionTitle
        title="Pillar Value Capture Trends"
        subtitle="As the executive sponsor, visibility into the business outcome each pillar drives — W1–W10, PRD Section 14 rollout"
      />
      <div className="mb-7 grid grid-cols-2 gap-4">
        {PRIMARY_KPIS.map((kpi, i) => (
          <div key={kpi.label} ref={(el) => { kpiChartRefs.current[i] = el; }}>
            <Card
              className={`p-4 transition-all duration-300 ${
                highlightedChart === i ? 'animate-pulse ring-2 ring-navy-400 shadow-lg' : ''
              }`}
            >
              <div className="text-[13px] font-bold text-[var(--ink)]">{kpi.label} Trend ({kpi.unit})</div>
              <div className="mt-0.5 text-[11px] font-medium text-navy-600">Pillar: {kpi.pillar} — {kpi.pillarNote}</div>
              <div className="mt-3 h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={buildKpiSeries(kpi.baselineNum, kpi.currentNum)} margin={{ top: 4, right: 12, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#a1a1aa' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#a1a1aa' }} axisLine={false} tickLine={false} width={34} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--border)' }} />
                    <Line type="monotone" dataKey="value" stroke={kpi.color} strokeWidth={2} dot={{ r: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        ))}

        <Card className="p-4">
          <div className="text-[13px] font-bold text-[var(--ink)]">Application Status Breakdown</div>
          <div className="mt-0.5 text-[11px] font-medium text-[var(--ink-muted)]">Live portfolio state — all applications in the POC footprint</div>
          <div className="mt-3 h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusBreakdown} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#a1a1aa' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="label" tick={{ fontSize: 10, fill: '#a1a1aa' }} axisLine={false} tickLine={false} width={70} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--border)' }} />
                <Bar dataKey="count" fill="#1e40af" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

    </div>
  );
}
