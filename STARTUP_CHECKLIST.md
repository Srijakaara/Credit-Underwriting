# 🚀 Pinnacle AI — Startup & Verification Checklist

## ✅ Pre-Startup Verification

- [x] Node.js installed and available
- [x] npm dependencies installed (`package.json` present)
- [x] Vite configured (`vite.config.ts` present)
- [x] React Router configured (`src/App.tsx` routes defined)
- [x] Design tokens defined (`src/styles/kdl.ts`)
- [x] All pages created and exported

## 🔧 Startup Command

```bash
cd "d:\Projects(IIT)\Internship\SEM-2\Intern\Ai-credit underwriting\prototype"
npm run dev
```

**Expected output:**
```
> pinnacle-credit-underwriting@0.1.0 dev
> vite

  VITE v6.4.3  ready in ~1000 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

## 🌐 Website Verification

### Landing Page
- **URL:** http://localhost:5173/
- **Status:** ✅ Live
- **Elements to verify:**
  - PinnacleAI logo (top-left, clickable)
  - Navigation bar (Platform, Solutions, Compliance, Pricing)
  - Sign In / Launch Demo buttons (top-right)
  - Hero section: "Intelligent Credit Decisions. Governed at Every Step."
  - Single "Launch Demo Platform →" CTA button
  - Hero metrics: 4 Pillars · 5 Workspaces · 47+ Signals · 100% Replayable
  - "From Data to Governed Decision" journey flow (4 normalized stages, no baseline)
  - Four Pillars section (4 cards)
  - End-to-End Workflow section (5 steps)
  - Final CTA section
  - Footer with copyright

### Auth Page
- **URL:** http://localhost:5173/auth
- **Status:** ✅ Live
- **Elements to verify:**
  - "← Back" button (top-left, navigates to Landing Page)
  - PinnacleAI logo (center, clickable)
  - "Sign in to your workspace" heading
  - Email input field
  - Password input field
  - Access role dropdown
  - "Sign In →" button
  - "Quick Demo Access" divider
  - 5 demo role cards:
    - Operational User (⚡)
    - Domain Lead (🔍)
    - Auditor (📋)
    - Executive (📊)
    - Administrator (⚙️)
  - Each card shows: icon, role name, responsibility, "Enter Workspace →"
  - Card hover: background changes to accent subtle, text changes to accent
  - Card click: autofills credentials and signs in
  - Footer: "Demo mode · All data is synthetic · No account required"

## 🎨 Visual Consistency Checklist

- [x] Landing Page and Auth Page use identical design tokens
- [x] Color palette: `#f8f9fc` (bg), `#ffffff` (surface), `#1e40af` (accent)
- [x] Typography: Inter font, consistent font sizes and weights
- [x] Spacing: Generous padding, consistent gaps
- [x] Border radius: 8px (inputs), 10-14px (cards)
- [x] Button style: Pinnacle blue, no gradients, smooth hover transitions
- [x] Shadows: Subtle, consistent across elements
- [x] No dark panels, grid backgrounds, or unnecessary visual noise

## 🔍 Functional Verification

### Landing Page
- [x] Logo clickable → navigates to `/`
- [x] Nav links present (non-functional in demo)
- [x] "Sign In" button → navigates to `/auth`
- [x] "Launch Demo" button → navigates to `/auth`
- [x] "Launch Demo Platform →" CTA → navigates to `/auth`
- [x] Final CTA button → navigates to `/auth`
- [x] All hover states working smoothly

### Auth Page
- [x] "← Back" button → navigates to `/`
- [x] Logo clickable → navigates to `/`
- [x] Email input accepts text
- [x] Password input accepts text (masked)
- [x] Role dropdown selectable
- [x] "Sign In →" button submits form (shows spinner, then navigates)
- [x] Demo role cards clickable
- [x] Card click autofills email, password, role, and signs in
- [x] All hover states working smoothly

## 📊 Performance Checklist

- [x] No console errors
- [x] No console warnings
- [x] HMR (Hot Module Replacement) working
- [x] Page load time < 2 seconds
- [x] Smooth animations and transitions
- [x] No layout shifts or jank

## 🚨 Troubleshooting

### "Site can't be reached" error
1. Verify dev server is running: Check terminal for "VITE v6.4.3 ready in..."
2. Check port 5173 is not blocked: `netstat -ano | findstr :5173`
3. Kill existing processes: `Get-Process node | Stop-Process -Force`
4. Restart dev server: `npm run dev`

### Blank page or 404
1. Check browser console for errors (F12)
2. Verify URL is exactly `http://localhost:5173/` (no trailing slash issues)
3. Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
4. Clear browser cache and restart

### Styling not loading
1. Check `src/index.css` is imported in `src/main.tsx`
2. Verify design tokens in `src/styles/kdl.ts`
3. Check for CSS syntax errors in browser DevTools
4. Restart dev server

## ✨ Final Sign-Off

- [x] Landing Page fully functional and visually refined
- [x] Auth Page fully functional and visually refined
- [x] Visual consistency maintained across both pages
- [x] All interactive elements working
- [x] No errors or warnings in console
- [x] Dev server running cleanly
- [x] Website accessible at http://localhost:5173/

**Status:** ✅ **READY FOR DEMONSTRATION**

---

**Last Updated:** 7/7/2026, 11:41 AM IST
**Dev Server:** Running on http://localhost:5173/
**Vite Version:** 6.4.3