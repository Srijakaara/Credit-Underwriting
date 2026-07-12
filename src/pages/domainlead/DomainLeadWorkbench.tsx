import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, CheckCircle, XCircle,
  TrendingUp, TrendingDown, User, Building, MapPin, Calendar, Info, Shield
} from 'lucide-react';
import { cn, formatCurrency, formatDate, getRiskColor } from '@/lib/utils';
import { SEGMENT_COLORS } from '@/lib/constants';
import { getApplicationById, getAIDecisionPackage, MOCK_APPLICATIONS } from '@/lib/mock/applications';
import { useDecisionStore } from '@/store/decisionStore';
import { useAuthStore } from '@/store/authStore';
import { caseStatusFor } from '@/lib/caseStatus';
import type { FinalDecision, LoanSegment } from '@/types';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

function ConfidenceRing({ confidence, level }: { confidence: number; level: string }) {
  const color = level === 'High' ? 'var(--success)' : level === 'Medium' ? 'var(--warning)' : 'var(--error)';
  const circumference = 2 * Math.PI * 28;
  const offset = circumference - (confidence / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="28" fill="none" stroke="var(--surface-muted)" strokeWidth="6" />
          <circle cx="32" cy="32" r="28" fill="none" stroke={color} strokeWidth="6"
            strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold font-mono" style={{ color }}>{confidence}%</span>
        </div>
      </div>
      <span className="text-xs font-medium" style={{ color }}>{level} Confidence</span>
    </div>
  );
}

export function DomainLeadWorkbench() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');
  const [decision, setDecision] = useState<string | null>(null);
  const [conditions, setConditions] = useState('');

  const user = useAuthStore(s => s.user);
  const queue = useDecisionStore(s => s.queue);
  const ingest = useDecisionStore(s => s.ingest);
  const recordDecision = useDecisionStore(s => s.recordDecision);
  useEffect(() => { ingest(); }, [ingest]);

  if (!caseId) {
    // Includes cases escalated this session via the Operational Workbench,
    // which only mutate the decision-store queue, not the raw app.status.
    const escalatedCases = MOCK_APPLICATIONS
      .filter(a => caseStatusFor(a, queue[a.id]).label === 'Escalated')
      .slice(0, 5);
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-[var(--ink)]">Domain Lead Workbench</h1>
          <p className="text-[var(--ink-2)] mt-1">Select an escalated case to review</p>
        </div>
        <div className="space-y-2">
          {escalatedCases.map(app => (
            <button key={app.id} onClick={() => navigate(`/domainlead/workbench/${app.id}`)}
              className="w-full flex items-center justify-between p-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-navy-400 transition-colors text-left">
              <div>
                <p className="font-medium text-[var(--ink)]">{app.applicant.name}</p>
                <p className="text-sm text-[var(--ink-muted)]">{app.referenceNumber} · {formatCurrency(app.loanAmount)}</p>
              </div>
              <Badge tone="critical">Escalated</Badge>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const app = getApplicationById(caseId);
  const aiPkg = getAIDecisionPackage(caseId);

  if (!app || !aiPkg) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[var(--ink-muted)]">Case not found</p>
      </div>
    );
  }

  const status = caseStatusFor(app, queue[app.id]);

  const recColor = aiPkg.overallRecommendation === 'Approve' ? 'text-green-600'
    : aiPkg.overallRecommendation === 'Reject' ? 'text-red-600' : 'text-amber-600';
  const recBg = aiPkg.overallRecommendation === 'Approve' ? 'bg-green-50 border-green-600'
    : aiPkg.overallRecommendation === 'Reject' ? 'bg-red-50 border-red-600'
    : 'bg-amber-50 border-amber-600';

  const handleDecision = (type: string) => {
    if (!user) return;

    const finalDecision: FinalDecision | undefined =
      type === 'Approved' || type === 'Conditional Approval' ? 'Approved'
      : type === 'Rejected' ? 'Rejected'
      : undefined;

    recordDecision({
      applicationId: app.id,
      decision: finalDecision === 'Approved' ? 'Approve' : finalDecision === 'Rejected' ? 'Reject' : 'Escalate',
      finalDecision,
      notes: conditions ? `${notes}\n\nConditions: ${conditions}` : notes,
      decidedBy: user.id,
      decidedByName: user.name,
      decidedByRole: user.role,
    });

    setDecision(type);
    setTimeout(() => navigate('/domainlead/queue'), 1500);
  };

  if (decision) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center">
          <CheckCircle className="w-6 h-6 text-green-600" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-[var(--ink)]">Final decision recorded: {decision}</p>
          <p className="text-sm text-[var(--ink-muted)] mt-1">Returning to escalated queue...</p>
        </div>
      </div>
    );
  }

  const si = aiPkg.supportingIntelligence;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button onClick={() => navigate('/domainlead/queue')}
          className="flex items-center gap-1 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors mt-1">
          <ArrowLeft className="w-4 h-4" /> Escalated Queue
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-semibold text-[var(--ink)]">{app.applicant.name}</h1>
            <span className={cn('px-2.5 py-1 rounded-lg text-xs font-semibold', SEGMENT_COLORS[app.segment as LoanSegment])}>
              {app.segment}
            </span>
            <Badge tone={status.tone}>{status.label}</Badge>
            <span className="text-sm font-mono text-[var(--ink-muted)]">{app.referenceNumber}</span>
          </div>
          <div className="flex items-center gap-4 mt-2 text-sm text-[var(--ink-2)]">
            <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" />{app.applicant.occupation}</span>
            <span className="flex items-center gap-1"><Building className="w-3.5 h-3.5" />{app.applicant.employer}</span>
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{app.applicant.city}</span>
            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Age {app.applicant.age}</span>
          </div>
        </div>
      </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Details */}
          <div className="space-y-4">
            <Card>
              <CardContent>
                <h3 className="text-xs font-semibold text-[var(--ink-muted)] uppercase tracking-wider mb-4">Application</h3>
                <div className="space-y-3">
                  {[
                    ['Loan Amount', formatCurrency(app.loanAmount), 'font-mono font-bold'],
                    ['Purpose', app.loanPurpose, ''],
                    ['Tenure', `${app.loanTenure} months`, 'font-mono'],
                    ['Annual Income', formatCurrency(app.applicant.annualIncome), 'font-mono'],
                    ['Submitted', formatDate(app.submittedAt), ''],
                    ['Existing Customer', app.applicant.existingCustomer ? `Yes (${app.applicant.customerSince})` : 'No', app.applicant.existingCustomer ? 'text-green-600' : ''],
                  ].map(([label, value, cls]) => (
                    <div key={label} className="flex justify-between text-sm">
                      <span className="text-[var(--ink-2)]">{label}</span>
                      <span className={cn('text-[var(--ink)]', cls)}>{value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Full Supporting Intelligence — always visible for Domain Lead */}
            <Card>
              <CardContent>
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="w-4 h-4 text-navy-600" />
                  <h4 className="text-xs font-semibold text-[var(--ink-muted)] uppercase tracking-wider">Credit History</h4>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--ink-2)]">CIBIL Score</span>
                    <span className="font-mono font-bold text-[var(--ink)]">{si.creditHistory.creditScore}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--ink-2)]">Utilization</span>
                    <span className="font-mono text-[var(--ink)]">{si.creditHistory.creditUtilization}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--ink-2)]">Existing Loans</span>
                    <span className="font-mono text-[var(--ink)]">{si.creditHistory.existingLoans}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--ink-2)]">Default History</span>
                    <span className={si.creditHistory.defaultHistory ? 'text-red-600' : 'text-green-600'}>
                      {si.creditHistory.defaultHistory ? 'Yes' : 'None'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <h4 className="text-xs font-semibold text-[var(--ink-muted)] uppercase tracking-wider mb-3">Banking Behaviour</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--ink-2)]">Avg Balance</span>
                    <span className="font-mono text-[var(--ink)]">{formatCurrency(si.bankingBehaviour.averageMonthlyBalance)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--ink-2)]">Salary Credit</span>
                    <span className={si.bankingBehaviour.salaryCredit ? 'text-green-600' : 'text-red-600'}>
                      {si.bankingBehaviour.salaryCredit ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--ink-2)]">Overdraft Instances</span>
                    <span className="font-mono text-[var(--ink)]">{si.bankingBehaviour.overdraftInstances}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: AI Assessment + Decision */}
          <div className="lg:col-span-2 space-y-4">
            {/* AI Recommendation */}
            <div className={cn('p-5 rounded-xl border-2', recBg)}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-xs font-semibold text-[var(--ink-muted)] uppercase tracking-wider mb-1">AI Recommendation</p>
                  <div className="flex items-center gap-3">
                    <span className={cn('text-3xl font-bold', recColor)}>{aiPkg.overallRecommendation}</span>
                    <span className={cn('px-2.5 py-1 rounded-lg text-sm font-semibold', getRiskColor(aiPkg.riskRating))}>
                      {aiPkg.riskRating} Risk
                    </span>
                  </div>
                  <p className="text-sm text-[var(--ink-2)] mt-3 leading-relaxed">{aiPkg.executiveSummary}</p>
                </div>
                <ConfidenceRing confidence={aiPkg.confidence} level={aiPkg.confidenceLevel} />
              </div>
            </div>

            {/* Drivers */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card>
                <CardContent>
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <h4 className="text-sm font-semibold text-[var(--ink)]">Positive Drivers</h4>
                  </div>
                  <ul className="space-y-2">
                    {aiPkg.positiveDrivers.map((d, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-[var(--ink-2)]">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-1.5 flex-shrink-0" />{d}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent>
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingDown className="w-4 h-4 text-red-600" />
                    <h4 className="text-sm font-semibold text-[var(--ink)]">Risk Drivers</h4>
                  </div>
                  <ul className="space-y-2">
                    {aiPkg.riskDrivers.map((d, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-[var(--ink-2)]">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-600 mt-1.5 flex-shrink-0" />{d}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Framework note */}
            <div className="p-4 rounded-xl border border-[var(--border)] bg-navy-50">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-navy-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-[var(--ink)]">{aiPkg.assessmentFramework}</p>
              </div>
            </div>

            {/* Final Decision Controls — only for cases actually escalated to the domain lead */}
            {status.label === 'Escalated' ? (
              <Card>
                <CardContent>
                  <h3 className="text-sm font-semibold text-[var(--ink)] mb-4">Final Decision</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[var(--ink)] mb-2">Domain Lead Notes</label>
                      <textarea value={notes} onChange={e => setNotes(e.target.value)}
                        placeholder="Document your expert rationale..."
                        rows={3}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-navy-500 resize-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[var(--ink)] mb-2">Conditions (optional)</label>
                      <input type="text" value={conditions} onChange={e => setConditions(e.target.value)}
                        placeholder="e.g. Collateral documentation required within 30 days"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-navy-500" />
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <Button variant="success" onClick={() => handleDecision('Approved')}>
                        <CheckCircle className="w-4 h-4" /> Approve
                      </Button>
                      <Button variant="danger" onClick={() => handleDecision('Rejected')}>
                        <XCircle className="w-4 h-4" /> Reject
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent>
                  <h3 className="text-sm font-semibold text-[var(--ink)] mb-2">Final Decision</h3>
                  <p className="text-sm text-[var(--ink-2)]">
                    This case is not currently escalated (status: {status.label}) — it is read-only here and does not
                    require domain-lead action.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
    </div>
  );
}
