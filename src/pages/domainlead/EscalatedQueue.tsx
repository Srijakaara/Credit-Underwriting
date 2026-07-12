import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, AlertTriangle, Clock, User } from 'lucide-react';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';
import { MOCK_APPLICATIONS, MOCK_AI_PACKAGES } from '@/lib/mock/applications';
import { useDecisionStore } from '@/store/decisionStore';
import { caseStatusFor } from '@/lib/caseStatus';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

type SortField = 'name' | 'amount' | 'escalated' | 'priority';

export function EscalatedQueue() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('escalated');
  const [sortOrder] = useState<'asc' | 'desc'>('asc');

  const queue = useDecisionStore(s => s.queue);
  const ingest = useDecisionStore(s => s.ingest);
  useEffect(() => { ingest(); }, [ingest]);

  const escalated = useMemo(() => {
    // Includes both cases generated as 'Escalated' in the mock dataset and
    // cases escalated this session via the Operational Workbench — the latter
    // never mutate the underlying app.status, only the decision-store queue.
    let items = MOCK_APPLICATIONS.filter(a => caseStatusFor(a, queue[a.id]).label === 'Escalated');

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      items = items.filter(a =>
        a.applicant.name.toLowerCase().includes(term) ||
        a.referenceNumber.toLowerCase().includes(term)
      );
    }

    items.sort((a, b) => {
      let aVal: any, bVal: any;
      switch (sortField) {
        case 'name':
          aVal = a.applicant.name;
          bVal = b.applicant.name;
          break;
        case 'amount':
          aVal = a.loanAmount;
          bVal = b.loanAmount;
          break;
        case 'escalated':
          aVal = new Date(a.submittedAt).getTime();
          bVal = new Date(b.submittedAt).getTime();
          break;
        case 'priority':
          const order = { High: 0, Medium: 1, Low: 2 };
          aVal = order[a.priority as keyof typeof order];
          bVal = order[b.priority as keyof typeof order];
          break;
      }
      return sortOrder === 'asc' ? (aVal < bVal ? -1 : 1) : (aVal > bVal ? -1 : 1);
    });

    return items;
  }, [searchTerm, sortField, sortOrder]);

  const allEscalated = useMemo(
    () => MOCK_APPLICATIONS.filter(a => caseStatusFor(a, queue[a.id]).label === 'Escalated'),
    [queue]
  );

  const stats = useMemo(() => ({
    total: allEscalated.length,
    high: allEscalated.filter(a => a.priority === 'High').length,
    slaRisk: allEscalated.filter(a => a.slaBreached).length,
  }), [allEscalated]);

  return (
    <div className="mx-auto max-w-[1400px]">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-gradient-to-br from-violet-600 to-violet-500">
            <AlertTriangle size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[var(--ink)]">Escalated Cases</h1>
            <p className="mt-0.5 text-sm text-[var(--ink-2)]">Cases requiring expert domain review</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex flex-col gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50">
              <AlertTriangle size={18} className="text-navy-600" />
            </div>
            <div className="text-2xl font-semibold text-[var(--ink)]">{stats.total}</div>
            <div className="text-[13px] text-[var(--ink-2)]">Total Escalated</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
              <User size={18} className="text-red-600" />
            </div>
            <div className="text-2xl font-semibold text-[var(--ink)]">{stats.high}</div>
            <div className="text-[13px] text-[var(--ink-2)]">High Priority</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <Clock size={18} className="text-amber-600" />
            </div>
            <div className="text-2xl font-semibold text-[var(--ink)]">{stats.slaRisk}</div>
            <div className="text-[13px] text-[var(--ink-2)]">SLA at Risk</div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex flex-1 items-center gap-2 border-r border-[var(--border)] px-3">
          <Search size={16} className="text-zinc-400" />
          <input
            type="text"
            placeholder="Search escalated cases..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="flex-1 border-none bg-transparent text-[13px] text-[var(--ink)] outline-none"
          />
        </div>
        <div className="flex items-center gap-2 pr-3">
          <Filter size={16} className="text-zinc-400" />
          <select
            value={sortField}
            onChange={e => setSortField(e.target.value as SortField)}
            className="cursor-pointer border-none bg-transparent text-[13px] font-medium text-[var(--ink-2)] outline-none"
          >
            <option value="escalated">Sort by Date</option>
            <option value="priority">Sort by Priority</option>
            <option value="amount">Sort by Amount</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="min-w-[760px]">
        {/* Header */}
        <div className="grid grid-cols-[1.2fr_1fr_1fr_1fr_1.1fr] items-center gap-4 border-b border-[var(--border)] bg-[var(--surface-2)] px-5 py-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Applicant</div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Amount</div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Segment</div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Escalated</div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">AI Confidence</div>
        </div>

        {/* Rows */}
        {escalated.length === 0 ? (
          <div className="p-12 text-center text-[var(--ink-2)]">
            <p className="font-medium">No escalated cases</p>
          </div>
        ) : (
          escalated.map((app, i) => {
            const aiPkg = MOCK_AI_PACKAGES.get(app.id);

            return (
              <div
                key={app.id}
                onClick={() => navigate(`/domainlead/workbench/${app.id}`)}
                className={`grid cursor-pointer grid-cols-[1.2fr_1fr_1fr_1fr_1.1fr] items-center gap-4 px-5 py-4 hover:bg-[var(--surface-2)] ${i < escalated.length - 1 ? 'border-b border-[var(--border)]' : ''}`}
              >
                <div>
                  <div className="text-[13px] font-semibold text-[var(--ink)]">{app.applicant.name}</div>
                  <div className="mt-0.5 text-xs text-[var(--ink-2)]">{app.referenceNumber}</div>
                </div>
                <div className="font-mono text-[13px] font-semibold text-[var(--ink)]">{formatCurrency(app.loanAmount)}</div>
                <div>
                  <Badge tone="neutral">{app.segment}</Badge>
                </div>
                <div className="text-[13px] text-[var(--ink-2)]">{formatRelativeTime(app.submittedAt)}</div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-2)]">
                    <div
                      className={`h-full rounded-full ${
                        aiPkg?.overallRecommendation === 'Approve'
                          ? 'bg-green-600'
                          : aiPkg?.overallRecommendation === 'Reject'
                            ? 'bg-red-600'
                            : 'bg-amber-600'
                      }`}
                      style={{ width: `${aiPkg?.confidence ?? 0}%` }}
                    />
                  </div>
                  <div className="w-9 shrink-0 font-mono text-[11px] text-[var(--ink-2)]">{aiPkg?.confidence ?? '—'}%</div>
                </div>
              </div>
            );
          })
        )}
        </div>
      </div>
    </div>
  );
}
