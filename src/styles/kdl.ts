// ============================================
// KAARA DESIGN LANGUAGE (KDL)
// Enterprise Design System for Pinnacle Credit Underwriting
// ============================================

// --------------------------------------------
// 1. TYPOGRAPHY SCALE
// --------------------------------------------
export const typography = {
  // Display hierarchy
  display: {
    xl: 'text-4xl font-semibold tracking-tight',      // Page hero titles
    lg: 'text-3xl font-semibold tracking-tight',      // Section heroes
    md: 'text-2xl font-semibold tracking-tight',    // Card heroes
  },
  
  // Title hierarchy
  title: {
    page: 'text-xl font-semibold tracking-tight',     // Page titles
    section: 'text-lg font-semibold',                 // Section titles
    card: 'text-base font-semibold',                  // Card titles
    sub: 'text-sm font-medium',                       // Subsection titles
  },
  
  // Body text
  body: {
    lg: 'text-base leading-relaxed',                  // Large body
    md: 'text-sm leading-relaxed',                    // Standard body
    sm: 'text-xs leading-relaxed',                    // Small body
  },
  
  // Labels
  label: {
    lg: 'text-sm font-medium uppercase tracking-wide', // Large labels
    md: 'text-xs font-medium uppercase tracking-wide', // Standard labels
    sm: 'text-[10px] font-semibold uppercase tracking-wider', // Micro labels
  },
  
  // Numeric displays
  numeric: {
    kpi: 'text-3xl font-semibold font-mono tracking-tight',      // KPI values
    financial: 'text-2xl font-semibold font-mono tracking-tight', // Financial values
    metric: 'text-lg font-medium font-mono',                      // Metric values
    micro: 'text-sm font-medium font-mono',                       // Small numbers
  },
  
  // Special
  caption: 'text-xs text-slate-500',
  micro: 'text-[10px] text-slate-400',
} as const;

// --------------------------------------------
// 2. SPACING SCALE (4px base)
// --------------------------------------------
export const spacing = {
  0: '0',
  1: '4px',    // 4
  2: '8px',    // 8
  3: '12px',   // 12
  4: '16px',   // 16
  5: '20px',   // 20
  6: '24px',   // 24
  8: '32px',   // 32
  10: '40px',  // 40
  12: '48px',  // 48
  16: '64px',  // 64
} as const;

// Tailwind classes
export const space = {
  xs: 'gap-1',      // 4px
  sm: 'gap-2',      // 8px
  md: 'gap-3',      // 12px
  lg: 'gap-4',      // 16px
  xl: 'gap-6',      // 24px
  '2xl': 'gap-8',   // 32px
  '3xl': 'gap-12',  // 48px
} as const;

export const pad = {
  xs: 'p-1',        // 4px
  sm: 'p-2',        // 8px
  md: 'p-3',        // 12px
  lg: 'p-4',        // 16px
  xl: 'p-6',        // 24px
  '2xl': 'p-8',     // 32px
} as const;

// --------------------------------------------
// 3. ELEVATION SYSTEM
// --------------------------------------------
export const elevation = {
  // Surface: Base layer, no shadow
  surface: 'bg-white dark:bg-slate-950',
  
  // Raised: Cards, panels (subtle depth)
  raised: 'bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800',
  
  // Floating: Overlays, dropdowns, modals
  floating: 'bg-white dark:bg-slate-900 shadow-lg shadow-slate-200/50 dark:shadow-black/50 border border-slate-200 dark:border-slate-700',
  
  // Interactive states
  hover: 'hover:shadow-md hover:-translate-y-px transition-all duration-200',
  active: 'active:shadow-sm active:translate-y-0',
} as const;

// --------------------------------------------
// 4. COLOR PHILOSOPHY (Intentional Use)
// --------------------------------------------
export const colors = {
  // Brand - Navigation, primary actions
  brand: {
    DEFAULT: 'text-indigo-600 dark:text-indigo-400',
    bg: 'bg-indigo-600',
    subtle: 'bg-indigo-50 dark:bg-indigo-950/30',
    border: 'border-indigo-200 dark:border-indigo-800',
  },
  
  // AI - AI surfaces, intelligence indicators
  ai: {
    DEFAULT: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-600',
    subtle: 'bg-violet-50 dark:bg-violet-950/30',
    border: 'border-violet-200 dark:border-violet-800',
  },
  
  // Success - Positive outcomes, approved
  success: {
    DEFAULT: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-600',
    subtle: 'bg-emerald-50 dark:bg-emerald-950/30',
    border: 'border-emerald-200 dark:border-emerald-800',
  },
  
  // Warning - Review required, attention
  warning: {
    DEFAULT: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-600',
    subtle: 'bg-amber-50 dark:bg-amber-950/30',
    border: 'border-amber-200 dark:border-amber-800',
  },
  
  // Critical - Rejected, critical risk
  critical: {
    DEFAULT: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-600',
    subtle: 'bg-rose-50 dark:bg-rose-950/30',
    border: 'border-rose-200 dark:border-rose-800',
  },
  
  // Neutral - Standard UI, inactive
  neutral: {
    DEFAULT: 'text-slate-600 dark:text-slate-400',
    bg: 'bg-slate-600',
    subtle: 'bg-slate-50 dark:bg-slate-900',
    border: 'border-slate-200 dark:border-slate-800',
    muted: 'text-slate-400 dark:text-slate-500',
  },
  
  // Ink - Text colors
  ink: {
    primary: 'text-slate-900 dark:text-slate-100',
    secondary: 'text-slate-600 dark:text-slate-400',
    muted: 'text-slate-400 dark:text-slate-500',
    inverse: 'text-white',
  },
} as const;

// --------------------------------------------
// 5. STATUS BADGE SYSTEM
// --------------------------------------------
export const badges = {
  // Confidence levels
  'high-confidence': {
    container: 'bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800',
    dot: 'bg-emerald-500',
    text: 'text-emerald-700 dark:text-emerald-300',
    label: 'High Confidence',
  },
  'medium-confidence': {
    container: 'bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800',
    dot: 'bg-amber-500',
    text: 'text-amber-700 dark:text-amber-300',
    label: 'Medium Confidence',
  },
  'low-confidence': {
    container: 'bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800',
    dot: 'bg-rose-500',
    text: 'text-rose-700 dark:text-rose-300',
    label: 'Low Confidence',
  },
  
  // Decision states
  approved: {
    container: 'bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800',
    text: 'text-emerald-700 dark:text-emerald-300',
    label: 'Approved',
  },
  rejected: {
    container: 'bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800',
    text: 'text-rose-700 dark:text-rose-300',
    label: 'Rejected',
  },
  'pending-review': {
    container: 'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700',
    text: 'text-slate-600 dark:text-slate-400',
    label: 'Pending Review',
  },
  escalated: {
    container: 'bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800',
    text: 'text-violet-700 dark:text-violet-300',
    label: 'Escalated',
  },
  'review-required': {
    container: 'bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800',
    text: 'text-amber-700 dark:text-amber-300',
    label: 'Review Required',
  },
  
  // Risk levels
  'low-risk': {
    container: 'bg-emerald-50 dark:bg-emerald-950/30',
    text: 'text-emerald-700 dark:text-emerald-300',
    label: 'Low Risk',
  },
  'medium-risk': {
    container: 'bg-amber-50 dark:bg-amber-950/30',
    text: 'text-amber-700 dark:text-amber-300',
    label: 'Medium Risk',
  },
  'high-risk': {
    container: 'bg-orange-50 dark:bg-orange-950/30',
    text: 'text-orange-700 dark:text-orange-300',
    label: 'High Risk',
  },
  'critical-risk': {
    container: 'bg-rose-50 dark:bg-rose-950/30',
    text: 'text-rose-700 dark:text-rose-300',
    label: 'Critical Risk',
  },
  
  // System states
  healthy: {
    container: 'bg-emerald-50 dark:bg-emerald-950/30',
    dot: 'bg-emerald-500',
    text: 'text-emerald-700 dark:text-emerald-300',
    label: 'Healthy',
  },
  attention: {
    container: 'bg-amber-50 dark:bg-amber-950/30',
    dot: 'bg-amber-500',
    text: 'text-amber-700 dark:text-amber-300',
    label: 'Attention',
  },
  critical: {
    container: 'bg-rose-50 dark:bg-rose-950/30',
    dot: 'bg-rose-500',
    text: 'text-rose-700 dark:text-rose-300',
    label: 'Critical',
  },
} as const;

// --------------------------------------------
// 6. CARD COMPONENT SYSTEM
// --------------------------------------------
export const cards = {
  // Metric Card - KPIs, numbers
  metric: {
    container: 'bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4',
    label: 'text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide',
    value: 'text-2xl font-semibold font-mono text-slate-900 dark:text-slate-100 mt-1',
    change: 'text-xs mt-2',
  },
  
  // Executive KPI Card - Large metrics for dashboards
  executiveKpi: {
    container: 'bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6',
    label: 'text-sm font-medium text-slate-500 dark:text-slate-400',
    value: 'text-4xl font-semibold font-mono text-slate-900 dark:text-slate-100 mt-2',
    context: 'text-sm text-slate-500 dark:text-slate-400 mt-1',
  },
  
  // AI Assessment Card - The hero card
  aiAssessment: {
    container: 'bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/20 dark:to-indigo-950/20 rounded-xl border border-violet-200 dark:border-violet-800/50 p-6',
    header: 'flex items-center gap-2 text-violet-700 dark:text-violet-300 text-sm font-medium',
    title: 'text-lg font-semibold text-slate-900 dark:text-slate-100 mt-4',
    confidence: 'text-5xl font-bold font-mono text-violet-600 dark:text-violet-400 mt-2',
    recommendation: 'text-xl text-slate-700 dark:text-slate-300 mt-4',
  },
  
  // Evidence Card - Supporting intelligence
  evidence: {
    container: 'bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden',
    header: 'px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50',
    title: 'text-sm font-medium text-slate-700 dark:text-slate-300',
    content: 'p-4',
    row: 'flex justify-between py-2 text-sm',
    label: 'text-slate-500 dark:text-slate-400',
    value: 'font-medium text-slate-700 dark:text-slate-300',
  },
  
  // Decision Card - Action area
  decision: {
    container: 'bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6',
    title: 'text-sm font-medium text-slate-700 dark:text-slate-300 uppercase tracking-wide',
    divider: 'h-px bg-slate-200 dark:bg-slate-800 my-4',
  },
  
  // Queue Card - List items
  queue: {
    container: 'bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-sm transition-all cursor-pointer',
    header: 'flex items-center justify-between',
    title: 'font-medium text-slate-900 dark:text-slate-100',
    meta: 'text-sm text-slate-500 dark:text-slate-400 mt-1',
    badge: 'flex items-center gap-2 mt-3',
  },
  
  // Timeline Card - Audit trails
  timeline: {
    container: 'relative pl-6 border-l-2 border-slate-200 dark:border-slate-800',
    dot: 'absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700',
    dotActive: 'absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-indigo-100 dark:ring-indigo-900/30',
    content: 'pb-6',
    time: 'text-xs text-slate-400 dark:text-slate-500',
    title: 'text-sm font-medium text-slate-700 dark:text-slate-300',
    description: 'text-sm text-slate-500 dark:text-slate-400 mt-1',
  },
  
  // Risk Card - Risk indicators
  risk: {
    low: 'bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4',
    medium: 'bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4',
    high: 'bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4',
    critical: 'bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 rounded-lg p-4',
  },
  
  // Alert Card - Notifications
  alert: {
    info: 'bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex gap-3',
    success: 'bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4 flex gap-3',
    warning: 'bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex gap-3',
    error: 'bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 rounded-lg p-4 flex gap-3',
  },
  
  // Information Card - Context, help
  info: {
    container: 'bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-800 p-4',
    title: 'text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2',
    content: 'text-sm text-slate-600 dark:text-slate-400 mt-2',
  },
} as const;

// --------------------------------------------
// 7. TABLE SYSTEM
// --------------------------------------------
export const table = {
  container: 'bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden',
  header: 'bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800',
  headerCell: 'px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider',
  row: 'border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors',
  cell: 'px-4 py-4 text-sm text-slate-700 dark:text-slate-300',
  cellMuted: 'px-4 py-4 text-sm text-slate-500 dark:text-slate-400',
  empty: 'py-12 text-center text-slate-500 dark:text-slate-400',
} as const;

// --------------------------------------------
// 8. BUTTON SYSTEM
// --------------------------------------------
export const buttons = {
  // Primary - Main actions
  primary: 'bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
  
  // Secondary - Supporting actions
  secondary: 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 px-4 py-2 rounded-lg font-medium text-sm transition-colors',
  
  // Ghost - Low emphasis
  ghost: 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 rounded-lg font-medium text-sm transition-colors',
  
  // Danger - Destructive
  danger: 'bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors',
  
  // Success - Positive
  success: 'bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors',
  
  // Sizes
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
} as const;

// --------------------------------------------
// 9. FORM ELEMENTS
// --------------------------------------------
export const forms = {
  input: 'w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
  select: 'w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500',
  label: 'block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1',
  helper: 'text-xs text-slate-500 dark:text-slate-400 mt-1',
} as const;

// --------------------------------------------
// 10. NAVIGATION
// --------------------------------------------
export const navigation = {
  // Sidebar zones
  sidebar: {
    workspace: 'px-4 py-4 border-b border-slate-800',
    nav: 'flex-1 px-3 py-4',
    user: 'px-4 py-4 border-t border-slate-800',
    utilities: 'px-4 py-2',
    footer: 'px-4 py-3 text-xs text-slate-500 border-t border-slate-800',
  },
  
  // Nav items
  navItem: 'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
  navItemActive: 'bg-indigo-600 text-white',
  navItemInactive: 'text-slate-400 hover:text-slate-100 hover:bg-slate-800',
  
  // Breadcrumb
  breadcrumb: 'flex items-center gap-2 text-sm',
  breadcrumbItem: 'text-slate-500 dark:text-slate-400',
  breadcrumbActive: 'text-slate-900 dark:text-slate-100 font-medium',
} as const;

// --------------------------------------------
// 11. MOTION
// --------------------------------------------
export const motion = {
  // Transitions
  fast: 'transition-all duration-150',
  normal: 'transition-all duration-200',
  slow: 'transition-all duration-300',
  
  // Hover effects
  hover: {
    lift: 'hover:-translate-y-0.5 hover:shadow-md transition-all duration-200',
    glow: 'hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-200',
    scale: 'hover:scale-105 transition-transform duration-200',
  },
  
  // Focus
  focus: 'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
  
  // Active
  active: 'active:scale-95 transition-transform',
  
  // Expand/Collapse
  expand: 'transition-all duration-300 ease-in-out',
} as const;

// --------------------------------------------
// 12. LAYOUT COMPOSITION
// --------------------------------------------
export const layout = {
  // Page structure
  page: 'min-h-screen bg-slate-50 dark:bg-slate-950',
  content: 'max-w-7xl mx-auto',
  
  // Section spacing
  section: 'py-8',
  sectionGap: 'space-y-8',
  
  // Grid patterns
  grid: {
    '2': 'grid grid-cols-1 md:grid-cols-2 gap-6',
    '3': 'grid grid-cols-1 md:grid-cols-3 gap-6',
    '4': 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6',
    dashboard: 'grid grid-cols-12 gap-6',
  },
  
  // Panel sizes
  panel: {
    full: 'col-span-12',
    half: 'col-span-12 md:col-span-6',
    third: 'col-span-12 md:col-span-4',
    quarter: 'col-span-12 sm:col-span-6 lg:col-span-3',
    twoThirds: 'col-span-12 md:col-span-8',
  },
} as const;

// Export combined KDL
export const KDL = {
  typography,
  spacing,
  space,
  pad,
  elevation,
  colors,
  badges,
  cards,
  table,
  buttons,
  forms,
  navigation,
  motion,
  layout,
} as const;

export default KDL;