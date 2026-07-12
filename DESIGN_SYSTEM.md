# BFSI Prototype — Design System & Technology Preferences

> **Status: LOCKED** — This document defines the canonical design system and tech stack for the prototype. All components, pages, and utilities must conform to these specifications.

---

## 1. Technology Stack

### Frontend Framework
| Package | Version | Role |
|---|---|---|
| React | 19 | UI library |
| TypeScript | 5.7 | Type-safe JavaScript |
| Vite | 6 | Build tool & dev server |

### Routing
| Package | Version | Role |
|---|---|---|
| React Router DOM | v7 | Client-side routing |

### UI & Styling
| Package | Version | Role |
|---|---|---|
| Tailwind CSS | v4 | Utility-first CSS |
| HeroUI | v3 | Component library (Cards, Chips, etc.) |
| Radix UI | latest | Headless primitives (Avatar, Dialog, Tabs, Select, Switch, Progress, Toast) |
| Framer Motion | latest | Animations |
| Lucide React | latest | Icons |

### Charts & Data Visualization
| Package | Version | Role |
|---|---|---|
| Recharts | v2 | Area charts, bar charts, KPI trend lines |

### State Management
| Package | Version | Role |
|---|---|---|
| Zustand | v5 | Lightweight global state |

### Utilities
| Package | Role |
|---|---|
| `clsx` + `tailwind-merge` | Conditional class merging |
| `class-variance-authority` (CVA) | Variant-based component styling |

### Build & Dev Tools
- Vite with `@vitejs/plugin-react`
- TypeScript with separate `tsconfig.app.json` and `tsconfig.node.json`
- `@tailwindcss/vite` — Tailwind v4 Vite plugin

### Deployment
- **Vercel** — hosting and CI/CD (auto-deploy on push to `main`)

### Data Layer
- **Simulated JSON mock** — no live backend or database
- **Local Storage** — persistence layer for prototype state

---

## 2. Typography

### Font Families
| Role | Font | Fallback |
|---|---|---|
| UI text (sans) | **Inter** | `system-ui`, `Segoe UI`, `Roboto`, `sans-serif` |
| Numbers / code (mono) | **JetBrains Mono** | `monospace` |

### Font Weights in Use
- Inter: `400` (regular), `500` (medium), `600` (semibold), `700` (bold), `800` (extrabold)

### CSS Custom Properties
```css
--font-sans: 'Inter', system-ui, 'Segoe UI', Roboto, sans-serif;
--font-mono: 'JetBrains Mono', monospace;
```

---

## 3. Color System

### Brand — Single-Hue Indigo
Aligned with `investmentservicing.kaara.ai`. The brand and CTA accent share the **same indigo hue** — no contrasting accent color.

| Token | Hex | Usage |
|---|---|---|
| `navy-950` | `#1e1b4b` | Darkest — dark mode surfaces, deep backgrounds |
| `navy-900` | `#1e1b4b` range | Dark mode surface base |
| `navy-50` | `#eef2ff` | Lightest — light mode tints |

> **Note:** `orange-*` tokens in the codebase are a **legacy naming holdover** — they map to indigo values, not orange. Always treat them as indigo.

### Semantic Status Colors
| Status | Hex | Background Tint | Usage |
|---|---|---|---|
| Success / Positive | `#0ca30c` | `green-100` | Approved, positive delta |
| Warning | `#a06400` | `amber-100` | Pending, caution |
| Error / Danger | `#f43f5e` | `red-100` (light tint) | Rejected, critical |

Each status color has a corresponding `-100` light background tint for use in badges and chips.

### Chart / Data-Viz Categorical Palette
6 validated colors for consistent series coloring across all charts:

| Index | Color Name | Usage |
|---|---|---|
| 1 | Blue | Primary series |
| 2 | Teal-green | Secondary series |
| 3 | Amber | Tertiary / warning series |
| 4 | Green | Positive / success series |
| 5 | Purple | Supplementary series |
| 6 | Red | Negative / danger series |

### Surface & Text Tokens (Theme-Aware)

```css
/* Light Theme (:root) */
--surface:  #ffffff;
--ink:      #0f0f0f;   /* near-black */
--border:   #e5e7eb;   /* light gray */

/* Dark Theme (:root[data-theme="dark"]) */
--surface:  /* navy-900 / navy-950 indigo-tinted deep */;
--ink:      #ffffff;
--border:   /* indigo-tinted muted */;
--ink-muted: /* indigo-tinted muted text */;
```

> **Rule:** Components must reference semantic CSS vars (`--surface`, `--ink`, `--border`) — **never hardcode** light/dark color values directly.

---

## 4. UI Principles

### 4.1 Single-Hue Brand System
- Brand color and CTA accent are the **same indigo** — not a contrasting accent.
- Produces a cohesive, professional look appropriate for BFSI (less "salesy").

### 4.2 Theme-Aware via CSS Custom Properties
- Light vs dark mode is controlled by swapping `:root` vs `:root[data-theme="dark"]` token sets.
- All components reference semantic vars, never hardcoded hex values.
- Theme toggle writes `data-theme="dark"` to the `<html>` element.

### 4.3 Status Badges Are Semantic, Not Brand-Colored
- `standard` status → neutral gray (not indigo).
- Priority colors are distinct from status colors.
- Reference `StatusBadges.tsx` as the canonical implementation.

### 4.4 Restrained Palette
- No rainbow of accent colors.
- One brand hue (indigo) + semantic green / amber / red for state communication.
- Chart palette is the only place multiple hues appear, and it is fixed to the 6 validated colors above.

---

## 5. Component Conventions

### Class Merging
Always use `cn()` (a wrapper around `clsx` + `tailwind-merge`) for conditional class composition:
```ts
import { cn } from '@/lib/utils';
```

### Variant-Based Styling
Use `cva()` from `class-variance-authority` for components with multiple visual variants:
```ts
import { cva, type VariantProps } from 'class-variance-authority';
```

### Animation
Use **Framer Motion** for all transitions and micro-interactions. Do not use raw CSS `transition` for complex animations.

### Icons
Use **Lucide React** exclusively. Do not mix icon libraries.

---

## 6. File & Folder Conventions

```
src/
├── components/       # Shared UI components
│   ├── ui/           # Primitives (Button, Badge, Card, etc.)
│   └── charts/       # Recharts wrappers
├── pages/            # Route-level page components
├── store/            # Zustand stores
├── lib/              # Utilities (cn, formatters, mock data)
├── types/            # TypeScript type definitions
└── assets/           # Static assets
```

---

## 7. Data & State Rules

- **No live API calls** — all data is simulated JSON.
- Mock data lives in `src/lib/mock/` or `src/lib/data/`.
- **Local Storage** is used for persisting user preferences (theme, filters, etc.) and any prototype "write" operations.
- Zustand stores are the single source of truth for global UI state.

---

## 8. Deployment Checklist

- [ ] All environment-specific values use `import.meta.env.*`
- [ ] No hardcoded localhost URLs
- [ ] `vercel.json` configured for SPA routing (rewrite `/*` → `/index.html`)
- [ ] `main` branch auto-deploys to Vercel

---

*Last updated: 2026-07-06 | Version: 1.0.0 — LOCKED*