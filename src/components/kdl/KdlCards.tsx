import React from 'react';

// KPI Card - Simple metric display
export function KpiCard({
  label,
  value,
  change,
  icon: Icon,
  color = 'indigo',
}: {
  label: string;
  value: string | number;
  change?: { value: string; type: 'up' | 'down' | 'neutral' };
  icon?: React.ElementType;
  color?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';
}) {
  const colorMap = {
    indigo: { bg: '#eef2ff', text: '#4f46e5', icon: '#6366f1' },
    emerald: { bg: '#d1fae5', text: '#059669', icon: '#10b981' },
    amber: { bg: '#fef3c7', text: '#d97706', icon: '#f59e0b' },
    rose: { bg: '#ffe4e6', text: '#e11d48', icon: '#f43f5e' },
    slate: { bg: '#f1f5f9', text: '#475569', icon: '#64748b' },
  };

  const colors = colorMap[color];

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      border: '1px solid #e2e8f0',
      padding: '20px',
      display: 'flex', flexDirection: 'column',
      transition: 'all 0.2s ease',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
        {Icon && (
          <div style={{
            width: '40px', height: '40px',
            borderRadius: '8px',
            backgroundColor: colors.bg,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon size={18} color={colors.icon} />
          </div>
        )}
        {change && (
          <div style={{
            fontSize: '12px', fontWeight: 600,
            color: change.type === 'up' ? '#059669' : change.type === 'down' ? '#e11d48' : '#64748b',
            display: 'flex', alignItems: 'center', gap: '4px',
          }}>
            {change.type === 'up' ? '↑' : change.type === 'down' ? '↓' : '−'} {change.value}
          </div>
        )}
      </div>
      <div style={{ fontSize: '24px', fontWeight: 600, fontFamily: 'JetBrains Mono', color: '#0f172a', letterSpacing: '-0.02em' }}>
        {value}
      </div>
      <div style={{ fontSize: '13px', color: '#64748b', marginTop: '8px' }}>
        {label}
      </div>
    </div>
  );
}

// Executive KPI - Large metric for dashboards
export function ExecutiveKpiCard({
  label,
  value,
  context,
  icon: Icon,
  color = 'indigo',
}: {
  label: string;
  value: string | number;
  context?: string;
  icon?: React.ElementType;
  color?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';
}) {
  const colorMap = {
    indigo: { bg: '#eef2ff', icon: '#6366f1' },
    emerald: { bg: '#d1fae5', icon: '#10b981' },
    amber: { bg: '#fef3c7', icon: '#f59e0b' },
    rose: { bg: '#ffe4e6', icon: '#f43f5e' },
    slate: { bg: '#f1f5f9', icon: '#64748b' },
  };

  const colors = colorMap[color];

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      border: '1px solid #e2e8f0',
      padding: '24px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        {Icon && (
          <div style={{
            width: '36px', height: '36px',
            borderRadius: '8px',
            backgroundColor: colors.bg,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon size={16} color={colors.icon} />
          </div>
        )}
        <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </div>
      </div>
      <div style={{ fontSize: '32px', fontWeight: 600, fontFamily: 'JetBrains Mono', color: '#0f172a', letterSpacing: '-0.02em', marginTop: '8px' }}>
        {value}
      </div>
      {context && (
        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '8px' }}>
          {context}
        </div>
      )}
    </div>
  );
}

// Status Badge
export function StatusBadge({
  label,
  status,
}: {
  label: string;
  status: 'approved' | 'rejected' | 'pending' | 'escalated' | 'high-confidence' | 'medium-confidence' | 'low-confidence';
}) {
  const statusMap = {
    approved: { bg: '#d1fae5', text: '#059669', border: '#a7f3d0' },
    rejected: { bg: '#ffe4e6', text: '#e11d48', border: '#fecdd3' },
    pending: { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1' },
    escalated: { bg: '#ede9fe', text: '#7c3aed', border: '#ddd6fe' },
    'high-confidence': { bg: '#d1fae5', text: '#059669', border: '#a7f3d0' },
    'medium-confidence': { bg: '#fef3c7', text: '#d97706', border: '#fde68a' },
    'low-confidence': { bg: '#ffe4e6', text: '#e11d48', border: '#fecdd3' },
  };

  const colors = statusMap[status];

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '4px 10px',
      borderRadius: '9999px',
      fontSize: '12px',
      fontWeight: 600,
      backgroundColor: colors.bg,
      color: colors.text,
      border: `1px solid ${colors.border}`,
      whiteSpace: 'nowrap',
    }}>
      <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: colors.text }} />
      {label}
    </span>
  );
}

// Alert Card
export function AlertCard({
  title,
  message,
  type = 'info',
  icon: Icon,
}: {
  title: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  icon?: React.ElementType;
}) {
  const typeMap = {
    info: { bg: '#dbeafe', border: '#bfdbfe', text: '#1e40af', icon: '#2563eb' },
    success: { bg: '#d1fae5', border: '#a7f3d0', text: '#065f46', icon: '#059669' },
    warning: { bg: '#fef3c7', border: '#fde68a', text: '#92400e', icon: '#d97706' },
    error: { bg: '#ffe4e6', border: '#fecdd3', text: '#831843', icon: '#e11d48' },
  };

  const colors = typeMap[type];

  return (
    <div style={{
      backgroundColor: colors.bg,
      border: `1px solid ${colors.border}`,
      borderRadius: '8px',
      padding: '12px 16px',
      display: 'flex',
      gap: '12px',
    }}>
      {Icon && <Icon size={16} color={colors.icon} style={{ flexShrink: 0, marginTop: '2px' }} />}
      <div>
        <div style={{ fontSize: '13px', fontWeight: 600, color: colors.text }}>
          {title}
        </div>
        <div style={{ fontSize: '12px', color: colors.text, marginTop: '2px', opacity: 0.8 }}>
          {message}
        </div>
      </div>
    </div>
  );
}