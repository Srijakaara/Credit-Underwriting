import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'neutral' | 'good' | 'warning' | 'critical' | 'info' | 'orange';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[var(--surface-2)] text-[var(--ink-2)] border-[var(--border)]',
  good: 'bg-green-100 text-green-700 border-transparent',
  warning: 'bg-amber-100 text-amber-700 border-transparent',
  critical: 'bg-red-100 text-red-700 border-transparent',
  info: 'bg-navy-100 text-navy-800 border-transparent',
  orange: 'bg-orange-100 text-orange-600 border-transparent',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    />
  );
}
