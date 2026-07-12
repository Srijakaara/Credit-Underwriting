import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind classes with proper precedence
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format currency with Indian Rupee symbol
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format number with commas
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Format date to readable string
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Format datetime to readable string
 */
export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  
  return formatDate(dateString);
}

/**
 * Get confidence level from percentage
 */
export function getConfidenceLevel(confidence: number): 'High' | 'Medium' | 'Low' {
  if (confidence >= 80) return 'High';
  if (confidence >= 50) return 'Medium';
  return 'Low';
}

/**
 * Get color class for confidence level
 */
export function getConfidenceColor(level: 'High' | 'Medium' | 'Low'): string {
  switch (level) {
    case 'High':
      return 'text-[var(--success)] bg-[var(--success-bg)]';
    case 'Medium':
      return 'text-[var(--warning)] bg-[var(--warning-bg)]';
    case 'Low':
      return 'text-[var(--error)] bg-[var(--error-bg)]';
  }
}

/**
 * Get color class for status
 */
export function getStatusColor(status: string): string {
  switch (status) {
    case 'Approved':
    case 'Auto-Approved':
      return 'text-[var(--success)] bg-[var(--success-bg)]';
    case 'Rejected':
    case 'Auto-Rejected':
      return 'text-[var(--error)] bg-[var(--error-bg)]';
    case 'Escalated':
      return 'text-[var(--warning)] bg-[var(--warning-bg)]';
    case 'In Review':
      return 'text-[var(--accent)] bg-[var(--accent-subtle)]';
    default:
      return 'text-[var(--ink-muted)] bg-[var(--surface-muted)]';
  }
}

/**
 * Get color class for risk rating
 */
export function getRiskColor(rating: string): string {
  switch (rating) {
    case 'Low':
      return 'text-[var(--success)]';
    case 'Medium':
      return 'text-[var(--warning)]';
    case 'High':
      return 'text-orange-500';
    case 'Critical':
      return 'text-[var(--error)]';
    default:
      return 'text-[var(--ink-muted)]';
  }
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

/**
 * Generate a random ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

/**
 * Calculate SLA status
 */
export function getSLAStatus(deadline: string): 'On Track' | 'At Risk' | 'Breached' {
  const deadlineDate = new Date(deadline);
  const now = new Date();
  const hoursUntil = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (deadlineDate < now) return 'Breached';
  if (hoursUntil < 4) return 'At Risk';
  return 'On Track';
}