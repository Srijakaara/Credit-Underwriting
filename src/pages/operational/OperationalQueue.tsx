import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowUpDown, Search, Filter, Zap } from 'lucide-react';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';
import { MOCK_APPLICATIONS, MOCK_AI_PACKAGES } from '@/lib/mock/applications';
import { useDecisionStore } from '@/store/decisionStore';
import { caseStatusFor, type CaseStatus } from '@/lib/caseStatus';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { Application } from '@/types';

type SortField = 'name' | 'amount' | 'submitted' | 'priority';
type SortOrder = 'asc' | 'desc';
type StatusFilter = 'all' | CaseStatus | 'Completed';

const STATUS_FILTERS: StatusFilter[] = ['all', 'Pending', 'Escalated', 'Rejected', 'Approved', 'Auto Approved', 'Completed'];

export function OperationalQueue() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialPriority = searchParams.get('priority');
  const initialStatus = searchParams.get('status');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('submitted');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filterPriority, setFilterPriority] = useState<'all' | 'High' | 'Medium' | 'Low'>(
    initialPriority === 'High' || initialPriority === 'Medium' || initialPriority === 'Low' ? initialPriority : 'all'
  );
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(
    STATUS_FILTERS.includes(initialStatus as StatusFilter) ? (initialStatus as StatusFilter) : 'all'
  );

  const queue = useDecisionStore(s => s.queue);
  const ingest = useDecisionStore(s => s.ingest);
  useEffect(() => { ingest(); }, [ingest]);

  // Only HITL cases still awaiting a human decision belong in the workbench
  // queue — auto-routed cases have already been straight-through processed.
  const autoRoutedCount = useMemo(
    () => Object.values(queue).filter(e => e.routing === 'auto').length,
    [queue]
  );

  const filtered = useMemo(() => {
    let items: Application[] = MOCK_APPLICATIONS;

    // Search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      items = items.filter(a =>
        a.applicant.name.toLowerCase().includes(term) ||
        a.referenceNumber.toLowerCase().includes(term)
      );
    }

    // Filter priority
    if (filterPriority !== 'all') {
      items = items.filter(a => a.priority === filterPriority);
    }

    // Filter status
    if (filterStatus === 'Completed') {
      items = items.filter(a => a.status === 'Approved' || a.status === 'Rejected' || a.status === 'Finalized');
    } else if (filterStatus !== 'all') {
      items = items.filter(a => caseStatusFor(a, queue[a.id]).label === filterStatus);
    }

    // Sort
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
        case 'submitted':
          aVal = new Date(a.submittedAt).getTime();
          bVal = new Date(b.submittedAt).getTime();
          break;
        case 'priority':
          const priorityOrder = { High: 0, Medium: 1, Low: 2 };
          aVal = priorityOrder[a.priority as keyof typeof priorityOrder];
          bVal = priorityOrder[b.priority as keyof typeof priorityOrder];
          break;
      }

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return items;
  }, [searchTerm, sortField, sortOrder, filterPriority, filterStatus, queue]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const stats = useMemo(() => ({
    total: MOCK_APPLICATIONS.length,
    high: MOCK_APPLICATIONS.filter(a => a.priority === 'High').length,
    medium: MOCK_APPLICATIONS.filter(a => a.priority === 'Medium').length,
    low: MOCK_APPLICATIONS.filter(a => a.priority === 'Low').length,
  }), []);

  return (
    <div className="mx-auto max-w-[1400px]">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="mb-2 text-xl font-semibold tracking-tight text-[var(--ink)]">Underwriting Queue</h1>
          <p className="text-sm text-[var(--ink-2)]">
            {filtered.length} case{filtered.length !== 1 ? 's' : ''} across all statuses
          </p>
        </div>
        {autoRoutedCount > 0 && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3.5 py-2.5">
            <Zap size={14} className="text-green-600" />
            <span className="text-[13px] font-medium text-green-700">
              {autoRoutedCount} case{autoRoutedCount !== 1 ? 's' : ''} auto-routed &amp; fast-tracked today
            </span>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button onClick={() => setFilterPriority('all')} className="text-left">
          <Card className={filterPriority === 'all' ? 'ring-2 ring-[var(--ink)]' : ''}>
            <CardContent><div className="text-2xl font-semibold text-[var(--ink)]">{stats.total}</div><div className="mt-1 text-[13px] text-[var(--ink-2)]">Total Cases</div></CardContent>
          </Card>
        </button>
        <button onClick={() => setFilterPriority('High')} className="text-left">
          <Card className={filterPriority === 'High' ? 'ring-2 ring-red-600' : ''}>
            <CardContent><div className="text-2xl font-semibold text-red-600">{stats.high}</div><div className="mt-1 text-[13px] text-[var(--ink-2)]">High Priority</div></CardContent>
          </Card>
        </button>
        <button onClick={() => setFilterPriority('Medium')} className="text-left">
          <Card className={filterPriority === 'Medium' ? 'ring-2 ring-amber-600' : ''}>
            <CardContent><div className="text-2xl font-semibold text-amber-600">{stats.medium}</div><div className="mt-1 text-[13px] text-[var(--ink-2)]">Medium Priority</div></CardContent>
          </Card>
        </button>
        <button onClick={() => setFilterPriority('Low')} className="text-left">
          <Card className={filterPriority === 'Low' ? 'ring-2 ring-green-600' : ''}>
            <CardContent><div className="text-2xl font-semibold text-green-600">{stats.low}</div><div className="mt-1 text-[13px] text-[var(--ink-2)]">Low Priority</div></CardContent>
          </Card>
        </button>
      </div>

      {/* Controls */}
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        {/* Search */}
        <div className="flex flex-1 items-center gap-2 border-r border-[var(--border)] px-3">
          <Search size={16} className="text-zinc-400" />
          <input
            type="text"
            placeholder="Search by name or reference..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="flex-1 border-none bg-transparent text-[13px] text-[var(--ink)] outline-none"
          />
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2 border-r border-[var(--border)] pr-3">
          <Filter size={16} className="text-zinc-400" />
          <select
            value={filterPriority}
            onChange={e => setFilterPriority(e.target.value as any)}
            className="cursor-pointer border-none bg-transparent text-[13px] font-medium text-[var(--ink-2)] outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="flex items-center gap-2 pr-3">
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as StatusFilter)}
            className="cursor-pointer border-none bg-transparent text-[13px] font-medium text-[var(--ink-2)] outline-none"
          >
            {STATUS_FILTERS.map(s => (
              <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="min-w-[820px]">
        {/* Header */}
        <div className="grid grid-cols-[1fr_1.2fr_1fr_1fr_0.8fr_1.1fr] items-center gap-4 border-b border-[var(--border)] bg-[var(--surface-2)] px-5 py-4">
          <button onClick={() => handleSort('name')} className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            Applicant {sortField === 'name' && <ArrowUpDown size={12} />}
          </button>
          <button onClick={() => handleSort('amount')} className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            Amount {sortField === 'amount' && <ArrowUpDown size={12} />}
          </button>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Segment</div>
          <button onClick={() => handleSort('submitted')} className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            Submitted {sortField === 'submitted' && <ArrowUpDown size={12} />}
          </button>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Status</div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">AI Confidence</div>
        </div>

        {/* Rows */}
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-[var(--ink-2)]">
            <p className="font-medium">No cases found</p>
          </div>
        ) : (
          filtered.map((app, i) => {
            const aiPkg = MOCK_AI_PACKAGES.get(app.id);
            const status = caseStatusFor(app, queue[app.id]);

            return (
              <div
                key={app.id}
                onClick={() => navigate(`/operational/workbench/${app.id}`)}
                className={`grid cursor-pointer grid-cols-[1fr_1.2fr_1fr_1fr_0.8fr_1.1fr] items-center gap-4 px-5 py-4 hover:bg-[var(--surface-2)] ${i < filtered.length - 1 ? 'border-b border-[var(--border)]' : ''}`}
              >
                {/* Applicant */}
                <div>
                  <div className="text-[13px] font-semibold text-[var(--ink)]">{app.applicant.name}</div>
                  <div className="mt-0.5 text-xs text-[var(--ink-2)]">{app.referenceNumber}</div>
                </div>

                {/* Amount */}
                <div className="font-mono text-[13px] font-semibold text-[var(--ink)]">{formatCurrency(app.loanAmount)}</div>

                {/* Segment */}
                <div>
                  <Badge tone="neutral">{app.segment}</Badge>
                </div>

                {/* Submitted */}
                <div className="text-[13px] text-[var(--ink-2)]">{formatRelativeTime(app.submittedAt)}</div>

                {/* Status */}
                <div>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>

                {/* AI Confidence */}
                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-2)]">
                    <div className="h-full rounded-full bg-navy-500" style={{ width: `${aiPkg?.confidence ?? 0}%` }} />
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
