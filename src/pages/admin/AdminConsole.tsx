import { useState } from 'react';
import { Settings, Users, Sliders, ChevronRight, ToggleLeft, ToggleRight, AlertTriangle, PackageCheck, Info, UserPlus, CheckCircle2, Clock, UserX, UserCheck } from 'lucide-react';
import { MOCK_USERS_DATA } from '@/lib/mock/users';
import { MOCK_MODEL_RELEASES } from '@/lib/mock/releaseGates';
import { useDecisionStore } from '@/store/decisionStore';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Role, User } from '@/types';

function formatAmount(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  return `₹${n.toLocaleString('en-IN')}`;
}

const ROLE_ASSIGNMENT_OPTIONS: { label: string; role: Role; department: string }[] = [
  { label: 'Loan Officer', role: 'operational', department: 'Retail Credit' },
  { label: 'SME Credit Officer', role: 'operational', department: 'SME Credit' },
  { label: 'Domain Lead', role: 'domain_lead', department: 'Credit Risk' },
  { label: 'Auditor', role: 'auditor', department: 'Internal Audit' },
  { label: 'Business Executive', role: 'executive', department: 'Business Executive Leadership' },
  { label: 'Admin', role: 'admin', department: 'Platform Operations' },
];

export function AdminConsole() {
  const envelopes = useDecisionStore(s => s.envelopes);
  const toggleHumanReview = useDecisionStore(s => s.toggleHumanReview);
  const [activeTab, setActiveTab] = useState<'autonomy' | 'users' | 'releases'>('autonomy');
  const [users, setUsers] = useState<User[]>(MOCK_USERS_DATA);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRoleLabel, setNewRoleLabel] = useState(ROLE_ASSIGNMENT_OPTIONS[0].label);

  function handleAddUser() {
    if (!newName.trim() || !newEmail.trim()) return;
    const assignment = ROLE_ASSIGNMENT_OPTIONS.find(o => o.label === newRoleLabel) ?? ROLE_ASSIGNMENT_OPTIONS[0];
    setUsers(prev => [
      ...prev,
      {
        id: `usr_${Date.now()}`,
        name: newName.trim(),
        email: newEmail.trim(),
        role: assignment.role,
        department: assignment.department,
      },
    ]);
    setNewName('');
    setNewEmail('');
    setNewRoleLabel(ROLE_ASSIGNMENT_OPTIONS[0].label);
  }

  function toggleSuspended(id: string) {
    setUsers(prev => prev.map(u =>
      u.id === id ? { ...u, status: u.status === 'Suspended' ? 'Active' : 'Suspended' } : u
    ));
  }

  const tabs = [
    { id: 'autonomy', label: 'Autonomy Envelopes', icon: Sliders },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'releases', label: 'Model Release Gates', icon: PackageCheck },
  ] as const;

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-600">
          <Settings size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-[var(--ink)]">Admin Console</h1>
          <p className="mt-0.5 text-sm text-[var(--ink-2)]">System configuration, autonomy envelopes and user management</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex w-full gap-1 overflow-x-auto rounded-lg bg-[var(--surface-2)] p-1 sm:w-fit">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex shrink-0 items-center gap-2 rounded-md px-4 py-2 text-[13px] font-medium transition-colors',
              activeTab === tab.id ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            )}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'autonomy' && (
        <div>
          {/* Warning Banner */}
          <div className="mb-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3.5">
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <div className="text-[13px] font-semibold text-amber-800">Autonomy Envelope Changes Require Approval</div>
              <div className="mt-0.5 text-xs text-amber-700">
                Changes to confidence thresholds and auto-approval limits are subject to risk committee review before activation.
              </div>
            </div>
          </div>

          {/* Envelopes Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {envelopes.map(env => (
              <Card key={env.segment} className="overflow-hidden">
                <CardContent className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-2)] px-5 py-4">
                  <div>
                    <div className="text-[15px] font-semibold text-[var(--ink)]">{env.segment}</div>
                    <div className="mt-0.5 text-xs text-[var(--ink-muted)]">Loan Segment</div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleHumanReview(env.segment)}
                    className={cn(env.requiresHumanReview && 'border-purple-200 bg-purple-50 text-purple-600 hover:bg-purple-100')}
                  >
                    {env.requiresHumanReview ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                    Human Review {env.requiresHumanReview ? 'On' : 'Off'}
                  </Button>
                </CardContent>

                <CardContent className="flex flex-col gap-3">
                  {/* Max Auto-Approve */}
                  <div>
                    <div className="mb-1.5 flex justify-between">
                      <span className="text-xs text-[var(--ink-muted)]">Max Auto-Approve</span>
                      <span className="font-mono text-[13px] font-semibold text-[var(--ink)]">{formatAmount(env.maxAutoApproveAmount)}</span>
                    </div>
                    <div className="h-1 rounded-full bg-[var(--surface-2)]">
                      <div className="h-full rounded-full bg-navy-600" style={{ width: `${Math.min((env.maxAutoApproveAmount / 5000000) * 100, 100)}%` }} />
                    </div>
                  </div>

                  {/* Min Confidence */}
                  <div>
                    <div className="mb-1.5 flex justify-between">
                      <span className="text-xs text-[var(--ink-muted)]">Min Confidence Threshold</span>
                      <span className="font-mono text-[13px] font-semibold text-[var(--ink)]">{env.minConfidenceThreshold}%</span>
                    </div>
                    <div className="h-1 rounded-full bg-[var(--surface-2)]">
                      <div className="h-full rounded-full bg-green-600" style={{ width: `${env.minConfidenceThreshold}%` }} />
                    </div>
                  </div>

                  {/* Escalation Threshold */}
                  <div>
                    <div className="mb-1.5 flex justify-between">
                      <span className="text-xs text-[var(--ink-muted)]">Escalation Threshold</span>
                      <span className="font-mono text-[13px] font-semibold text-[var(--ink)]">{env.escalationThreshold}%</span>
                    </div>
                    <div className="h-1 rounded-full bg-[var(--surface-2)]">
                      <div className="h-full rounded-full bg-amber-500" style={{ width: `${env.escalationThreshold}%` }} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="flex flex-col gap-5">
          <Card className="p-5">
            <div className="mb-4 flex items-center gap-2">
              <UserPlus size={16} className="text-navy-600" />
              <span className="text-sm font-semibold text-[var(--ink)]">Add User &amp; Assign Role</span>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Full name"
                className="w-full flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-navy-500"
              />
              <input
                type="email"
                value={newEmail}
                onChange={e => setNewEmail(e.target.value)}
                placeholder="Email"
                className="w-full flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-navy-500"
              />
              <select
                value={newRoleLabel}
                onChange={e => setNewRoleLabel(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-navy-500 sm:w-48"
              >
                {ROLE_ASSIGNMENT_OPTIONS.map(o => (
                  <option key={o.label} value={o.label}>{o.label}</option>
                ))}
              </select>
              <Button onClick={handleAddUser} disabled={!newName.trim() || !newEmail.trim()} className="shrink-0">
                Add user
              </Button>
            </div>
          </Card>

          <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user: User) => {
                  const isSuspended = user.status === 'Suspended';
                  return (
                    <tr key={user.id} className={cn('border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)]', isSuspended && 'opacity-60')}>
                      <td className="px-5 py-3.5">
                        <div className="text-sm font-semibold text-[var(--ink)]">{user.name}</div>
                        <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{user.email}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone="neutral" className="capitalize">{user.role.replace('_', ' ')}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-[var(--ink-muted)]">{user.department ?? '—'}</td>
                      <td className="px-5 py-3.5">
                        <Badge tone={isSuspended ? 'critical' : 'good'}>{isSuspended ? 'Suspended' : 'Active'}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline" size="sm">
                            Manage <ChevronRight size={12} />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleSuspended(user.id)}
                            className={cn(isSuspended ? 'border-green-200 text-green-600 hover:bg-green-50' : 'border-red-200 text-red-600 hover:bg-red-50')}
                          >
                            {isSuspended ? <UserCheck size={12} /> : <UserX size={12} />}
                            {isSuspended ? 'Reactivate' : 'Suspend'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'releases' && (
        <Card className="overflow-hidden">
          <CardContent className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface-2)] px-5 py-4">
            <PackageCheck size={16} className="text-[var(--ink-muted)]" />
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--ink)]">Model Release Gates</h2>
            <span
              title="Every release must clear a shadow gate (≥88% agreement with senior-underwriter decisions) before promotion, then sustain a production-band gate (≥92% no-safety-incident rate) to stay live."
              className="cursor-help text-[var(--ink-muted)]"
            >
              <Info size={14} />
            </span>
          </CardContent>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
                  <th className="px-5 py-3.5">Model</th>
                  <th className="px-5 py-3.5">Version</th>
                  <th className="px-5 py-3.5 text-center">Model Card</th>
                  <th className="px-5 py-3.5 text-center">Bias Report</th>
                  <th className="px-5 py-3.5 text-center">Rollback Plan</th>
                  <th className="px-5 py-3.5">Gate Status</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_MODEL_RELEASES.map(release => {
                  const isLive = release.status === 'Approved' && release.productionGate.passed;
                  const isShadow = !isLive && release.shadowGate.passed;
                  const gateLabel = isLive ? 'Approved' : isShadow ? 'Shadow Testing' : 'Pending Review';
                  const gateTone: BadgeTone = isLive ? 'good' : isShadow ? 'info' : 'warning';

                  const biasPassed = release.biasReportStatus === 'Passed';
                  const biasIcon = biasPassed ? (
                    <CheckCircle2 size={16} className="text-green-600" />
                  ) : release.biasReportStatus === 'Flagged' ? (
                    <AlertTriangle size={16} className="text-amber-500" />
                  ) : (
                    <Clock size={16} className="text-amber-500" />
                  );

                  return (
                    <tr key={release.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)]">
                      <td className="px-5 py-3.5">
                        <div className="text-sm font-semibold text-[var(--ink)]">{release.pillar}</div>
                        <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{release.name}</div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[13px] text-[var(--ink-2)]">v{release.version}</td>
                      <td className="px-5 py-3.5 text-center" title={release.modelCardSummary}>
                        <CheckCircle2 size={16} className="mx-auto text-green-600" />
                      </td>
                      <td className="px-5 py-3.5 text-center" title={release.biasReportStatus}>
                        <span className="mx-auto flex w-fit">{biasIcon}</span>
                      </td>
                      <td className="px-5 py-3.5 text-center" title={release.rollbackPlan}>
                        <CheckCircle2 size={16} className="mx-auto text-green-600" />
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={gateTone}>{gateLabel}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

    </div>
  );
}
