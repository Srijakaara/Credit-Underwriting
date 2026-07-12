import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Clock, CheckCircle2, AlertCircle, ArrowRight, TrendingUp, List, Zap } from 'lucide-react';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';
import { MOCK_APPLICATIONS, MOCK_AI_PACKAGES } from '@/lib/mock/applications';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export function OperationalDashboard() {
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const all = MOCK_APPLICATIONS;
    const pending = all.filter(a => a.status === 'Pending' || a.status === 'In Review');
    const completed = all.filter(a => a.status === 'Approved' || a.status === 'Rejected' || a.status === 'Finalized');
    const escalated = all.filter(a => a.status === 'Escalated');
    const highPriority = all.filter(a => a.priority === 'High');

    return {
      pending: pending.length,
      completed: completed.length,
      escalated: escalated.length,
      highPriority: highPriority.length,
      recentCases: pending.slice(0, 5),
      recentCompleted: completed.slice(0, 3),
    };
  }, []);

  return (
    <div className="mx-auto max-w-[1400px]">
      {/* Page Header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-gradient-to-br from-navy-600 to-navy-500">
            <Briefcase size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[var(--ink)]">Underwriting Dashboard</h1>
            <p className="mt-0.5 text-sm text-[var(--ink-2)]">Your workspace — cases awaiting review and recent activity</p>
          </div>
        </div>
        <Button variant="accent" onClick={() => navigate('/operational/queue')}>
          <List size={16} />
          Open Queue
        </Button>
      </div>

      {/* KPI Row */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button onClick={() => navigate('/operational/queue?status=Pending')} className="text-left">
          <Card className="transition-colors hover:border-navy-300">
            <CardContent className="flex flex-col gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50">
                <Clock size={18} className="text-navy-600" />
              </div>
              <div className="text-2xl font-semibold tracking-tight text-[var(--ink)]">{stats.pending}</div>
              <div className="text-[13px] text-[var(--ink-2)]">Awaiting Review</div>
            </CardContent>
          </Card>
        </button>
        <button onClick={() => navigate('/operational/queue?priority=High')} className="text-left">
          <Card className="transition-colors hover:border-red-300">
            <CardContent className="flex flex-col gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                <AlertCircle size={18} className="text-red-600" />
              </div>
              <div className="text-2xl font-semibold tracking-tight text-[var(--ink)]">{stats.highPriority}</div>
              <div className="text-[13px] text-[var(--ink-2)]">High Priority</div>
            </CardContent>
          </Card>
        </button>
        <button onClick={() => navigate('/operational/queue?status=Completed')} className="text-left">
          <Card className="transition-colors hover:border-green-300">
            <CardContent className="flex flex-col gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                <CheckCircle2 size={18} className="text-green-600" />
              </div>
              <div className="text-2xl font-semibold tracking-tight text-[var(--ink)]">{stats.completed}</div>
              <div className="text-[13px] text-[var(--ink-2)]">Completed Today</div>
            </CardContent>
          </Card>
        </button>
        <button onClick={() => navigate('/operational/queue?status=Escalated')} className="text-left">
          <Card className="transition-colors hover:border-amber-300">
            <CardContent className="flex flex-col gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                <TrendingUp size={18} className="text-amber-600" />
              </div>
              <div className="text-2xl font-semibold tracking-tight text-[var(--ink)]">{stats.escalated}</div>
              <div className="text-[13px] text-[var(--ink-2)]">Escalated</div>
            </CardContent>
          </Card>
        </button>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr]">
        {/* Left: Cases Awaiting Review */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-5">
            <div>
              <h3 className="text-base font-semibold text-[var(--ink)]">Cases Awaiting Review</h3>
              <p className="mt-0.5 text-[13px] text-[var(--ink-2)]">Prioritized by urgency and submission time</p>
            </div>
            <button
              onClick={() => navigate('/operational/queue')}
              className="flex items-center gap-1 text-[13px] font-medium text-navy-600 hover:text-navy-700"
            >
              View All <ArrowRight size={14} />
            </button>
          </div>

          {stats.recentCases.length === 0 ? (
            <div className="p-12 text-center text-[var(--ink-2)]">
              <CheckCircle2 size={32} className="mx-auto mb-3 text-green-500" />
              <p className="font-medium">Queue is clear</p>
              <p className="mt-1 text-[13px]">No cases awaiting review</p>
            </div>
          ) : (
            <div>
              {stats.recentCases.map((app, i) => {
                const aiPkg = MOCK_AI_PACKAGES.get(app.id);
                const isHighPriority = app.priority === 'High';

                return (
                  <div
                    key={app.id}
                    onClick={() => navigate(`/operational/workbench/${app.id}`)}
                    className={`flex cursor-pointer items-center gap-4 px-6 py-4 hover:bg-[var(--surface-2)] ${i < stats.recentCases.length - 1 ? 'border-b border-[var(--border)]' : ''}`}
                  >
                    {/* Priority indicator */}
                    <div className={`h-10 w-[3px] flex-shrink-0 rounded-sm ${isHighPriority ? 'bg-red-600' : 'bg-zinc-200'}`} />

                    {/* Case info */}
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--ink)]">{app.applicant.name}</span>
                        <Badge tone="neutral">{app.segment}</Badge>
                        {isHighPriority && <Badge tone="critical">High Priority</Badge>}
                      </div>
                      <div className="text-[13px] text-[var(--ink-2)]">
                        {app.referenceNumber} · {formatCurrency(app.loanAmount)} · {app.loanPurpose}
                      </div>
                      <div className="mt-0.5 text-xs text-zinc-400">Submitted {formatRelativeTime(app.submittedAt)}</div>
                    </div>

                    {/* AI Confidence */}
                    <div className="w-28 flex-shrink-0">
                      <div className="mb-1 text-xs text-zinc-400">AI Confidence</div>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-2)]">
                          <div className="h-full rounded-full bg-navy-500" style={{ width: `${aiPkg?.confidence ?? 0}%` }} />
                        </div>
                        <div className="w-9 shrink-0 text-right font-mono text-[13px] font-semibold text-[var(--ink)]">
                          {aiPkg?.confidence ?? '—'}%
                        </div>
                      </div>
                    </div>

                    <ArrowRight size={16} className="flex-shrink-0 text-zinc-400" />
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
          {/* Quick Start */}
          <div className="rounded-xl bg-gradient-to-br from-navy-600 to-violet-600 p-6 text-white">
            <div className="mb-3 flex items-center gap-2">
              <Zap size={18} className="text-white/90" />
              <span className="text-sm font-semibold opacity-90">Quick Start</span>
            </div>
            <p className="mb-4 text-[13px] leading-relaxed opacity-80">
              {stats.highPriority > 0
                ? `${stats.highPriority} high-priority case${stats.highPriority > 1 ? 's' : ''} require immediate attention.`
                : `${stats.pending} case${stats.pending !== 1 ? 's' : ''} awaiting your review.`}
            </p>
            <button
              onClick={() => navigate('/operational/queue')}
              className="w-full rounded-lg border border-white/20 bg-white/15 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/25"
            >
              Start Reviewing →
            </button>
          </div>

          {/* Recently Completed */}
          <Card className="overflow-hidden">
            <div className="border-b border-[var(--border)] px-5 py-4">
              <h3 className="text-[15px] font-semibold text-[var(--ink)]">Recently Completed</h3>
            </div>
            {stats.recentCompleted.map((app, i) => (
              <div
                key={app.id}
                className={`flex items-center gap-3 px-5 py-3 ${i < stats.recentCompleted.length - 1 ? 'border-b border-[var(--border)]' : ''}`}
              >
                <div
                  className={`h-2 w-2 flex-shrink-0 rounded-full ${
                    app.status === 'Approved' || app.status === 'Finalized' ? 'bg-green-500' : 'bg-red-500'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-medium text-[var(--ink)]">
                    {app.applicant.name}
                  </div>
                  <div className="text-xs text-[var(--ink-2)]">
                    {app.status} · {formatRelativeTime(app.submittedAt)}
                  </div>
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}
