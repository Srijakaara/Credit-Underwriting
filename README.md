# Pinnacle AI Credit Underwriting — Frontend Prototype

A high-fidelity frontend prototype for an AI-powered credit underwriting platform built with React 19, TypeScript, Vite, and Tailwind CSS.

## Overview

This prototype demonstrates a modern enterprise banking platform with role-based access, unified AI assessment workflows, and explainable decision-making. It implements the complete product blueprint with five independent role experiences.

## Technology Stack

- **Frontend:** React 19, TypeScript 5.7
- **Build:** Vite 6, Tailwind CSS v4
- **Routing:** React Router DOM v7
- **State:** Zustand v5
- **UI Components:** HeroUI v3, Radix UI
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Charts:** Recharts v2
- **Utilities:** clsx, tailwind-merge, CVA

## Project Structure

```
src/
├── components/
│   ├── layout/           # Sidebar, Header, RoleShell
│   ├── ui/               # Shared primitives (coming Phase 3+)
│   └── shared/           # AI Decision Package, etc. (coming Phase 3+)
├── pages/
│   ├── Landing.tsx       # Public landing page
│   ├── Auth.tsx          # Role selector
│   ├── RoleDashboard.tsx # Router hub
│   ├── operational/      # Operational User surfaces
│   ├── domainlead/       # Domain Lead surfaces
│   ├── auditor/          # Auditor surfaces
│   ├── executive/        # Executive surfaces
│   └── admin/            # Administrator surfaces
├── store/
│   └── authStore.ts      # Zustand auth + mock users
├── lib/
│   ├── utils.ts          # Formatting, color helpers
│   ├── constants.ts      # Role labels, frameworks, etc.
│   └── mock/             # Mock data (coming Phase 3)
├── types/
│   └── index.ts          # All TypeScript types
├── App.tsx               # Root router
├── main.tsx              # Entry point
└── index.css             # Design system tokens
```

## Design System

### Colors
- **Brand:** Single-hue indigo (navy-50 to navy-950)
- **Status:** Green (#0ca30c), Amber (#a06400), Red (#f43f5e)
- **Chart Palette:** 6 validated colors (blue, teal, amber, green, purple, red)
- **Theme-Aware:** CSS custom properties for light/dark mode

### Typography
- **UI Text:** Inter (400/500/600/700/800)
- **Numbers/Code:** JetBrains Mono

### Surfaces
- **Sidebar:** Dark (navy-950), fixed width, role-specific nav
- **Header:** Light, theme toggle, role switcher, notifications
- **Content:** Light background with elevated cards

## Roles & Access

### 1. Operational User
- **Purpose:** Review AI assessments and make lending decisions
- **Pages:** Dashboard, Queue, Workbench
- **Key Actions:** Approve, Reject, Override, Escalate

### 2. Domain Lead
- **Purpose:** Expert review of escalated cases
- **Pages:** Escalated Queue, Workbench, Replay
- **Key Actions:** Final approval/decline, conditional decisions

### 3. Auditor
- **Purpose:** Independent governance review
- **Pages:** Console, Replay
- **Key Actions:** Search, reconstruct, audit findings

### 4. Executive
- **Purpose:** Portfolio-level business oversight
- **Pages:** Dashboard
- **Key Actions:** Monitor KPIs, segment performance, AI adoption

### 5. Administrator
- **Purpose:** Platform configuration
- **Pages:** Console, Users
- **Key Actions:** Manage roles, permissions, autonomy envelopes

## Running the Prototype

### Development
```bash
npm install
npm run dev
```
Open `http://localhost:5173` (or next available port)

### Production Build
```bash
npm run build
npm run preview
```

## Authentication (Prototype Only)

No real authentication. The `/auth` page is a role selector that logs in a mock user:

- **Operational User:** Priya Sharma (Retail Credit)
- **Domain Lead:** Kavitha Nair (Credit Risk)
- **Auditor:** Rajesh Iyer (Internal Audit)
- **Executive:** Sunita Patel (Executive Leadership)
- **Administrator:** Vikram Singh (Platform Operations)

## Navigation

Navigation is **role-based and non-crossing**:
- Each role has its own sidebar navigation tree
- No cross-role navigation paths
- Depth within a role is unlimited
- Breadth across roles does not exist

## Implementation Phases

### Phase 1 ✅ Complete
- Project scaffolding
- Design system tokens
- Routing structure
- Layout shells (Sidebar, Header, RoleShell)
- All 11 placeholder pages
- Auth store with mock users

### Phase 2 (Current)
- Landing page polish
- Authentication flow
- Role Dashboard routing
- Navigation verification

### Phase 3 (Next)
- Operational Queue (case prioritization)
- Operational Workbench (flagship surface)
- AI Decision Package viewer
- Progressive Evidence component
- Decision Controls (Approve/Reject/Override/Escalate)

### Phase 4
- Domain Lead Workbench
- Replay (decision reconstruction)
- Auditor Console

### Phase 5
- Executive Dashboard (KPIs, charts)
- Admin Console (configuration)

### Phase 6
- Animations (Framer Motion)
- Responsiveness
- Accessibility
- Polish

## Key Design Principles

1. **Business Before Technology** — Every surface exists because a business responsibility exists
2. **Progressive Intelligence** — Conclusions shown first; supporting evidence revealed as confidence drops
3. **Unified AI Assessment** — Multiple evidence sources converge into one reviewable recommendation
4. **Segment-Specific Frameworks** — Retail, SME, Secured, Unsecured each assessed on their own terms
5. **Human in the Loop** — AI proposes; a person always decides on non-straightforward cases
6. **Explainability** — Every recommendation carries a rationale
7. **Separation of AI and Policy** — Business Rules Engine applies bank policy as distinct step
8. **Institutional Learning** — Decisions and overrides compound into better future judgement
9. **Single Responsibility** — Every surface, stage, and persona does exactly one job
10. **Role-Based Information Access** — Navigation and visibility never cross a role boundary

## Mock Data

All data is simulated using JSON. No live backend or database.

**Mock Users:** 6 users (1 per role + 1 extra operational user)
**Mock Applications:** Coming Phase 3 (50+ cases across all segments)
**Mock Assessments:** Coming Phase 3 (AI Decision Packages with varied confidence levels)
**Mock Audit Trail:** Coming Phase 4 (full decision history for Replay)

## Deployment

Configured for **Vercel** with auto-deploy on push to `main`:
- `vercel.json` configured for SPA routing
- Environment variables via `import.meta.env.*`
- No hardcoded URLs

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

Confidential — Internal Use Only. Pinnacle National Bank.

---

**Status:** Phase 2 in progress  
**Last Updated:** 2026-07-06  
**Version:** 0.1.0