# Tasks — Body Progress Tracker

## Status key
- [x] Done
- [ ] To do

---

## Phase 1 — Foundation
- [x] 1.1 Scaffold Next.js 14 app with TypeScript, Tailwind, App Router
- [x] 1.2 Install Dexie, Recharts, React Hook Form, Zod, date-fns, next-pwa
- [x] 1.3 Define TypeScript types (CheckIn, TrainingSession, Profile, etc.)
- [x] 1.4 Set up Dexie schema v1 with all stores and indexes
- [x] 1.5 Write profile CRUD (get, save, default)
- [x] 1.6 Write check-in CRUD with calculation on save
- [x] 1.7 Write training session and saved exercise CRUD
- [x] 1.8 PWA manifest, icons, next-pwa service worker

## Phase 2 — Calculations
- [x] 2.1 Jackson-Pollock body fat formula with median skinfold
- [x] 2.2 e1RM and hard-set logic
- [x] 2.3 7-day rolling average weight
- [x] 2.4 N-week change and weekly rate
- [x] 2.5 Recovery 7-day averages, 28-day baseline, flags
- [x] 2.6 Lean-muscle holding/losing logic
- [x] 2.7 Muscle focus: volume score, lagging sites, balance gaps
- [x] 2.8 Progress status: Progressing / Flat / Losing strength
- [x] 2.9 Due-today schedule logic

## Phase 3 — UI
- [x] 3.1 Global layout, Nav, footer disclaimer
- [x] 3.2 Quick Log widget
- [x] 3.3 Dashboard: summary cards, status, recovery, goal, muscle focus, charts
- [x] 3.4 Full check-in form with validation and pre-fill
- [x] 3.5 Training session form with exercise rows, sets, e1RM display
- [x] 3.6 History table with sort, edit, delete, gap warning
- [x] 3.7 Settings page (profile, goals, recovery toggle, reminder)
- [x] 3.8 Export/import page (JSON + CSV)
- [x] 3.9 Shared: ConfirmDialog, DueTodayList

## Phase 4 — Polish
- [x] 4.1 First-run profile setup prompt (if no profile saved)
- [x] 4.2 Notification API wiring for daily reminder
- [x] 4.3 Limb site chart on dashboard (toggle per site)
- [x] 4.4 e1RM-over-time chart per exercise (selectable)
- [x] 4.5 Linting clean pass
