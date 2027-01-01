# FORWARD 2027 — Roadmap

The repository separates **deployed infrastructure** from features proven end-to-end. See [production acceptance #7](https://github.com/AkashBommidi27/Forward-2027/issues/7) for outstanding verification.

## v0.1.0 — Offline-first baseline (shipped)
Goals, habit tracker, journal, wellness, finance, planner, focus and private local backups.

## v0.2.0 — Responsive Notes and Companion (shipped)
Responsive layouts, searchable notes, theme palettes, privacy preferences and rule-based offline assistant.

## v0.3.x — Cloud account and LLM integration (infrastructure deployed; acceptance incomplete)
- [x] Vercel production website connected to GitHub `main` and automatic deployments.
- [x] Dedicated Supabase project, initial migration, RLS and conflict-aware snapshot RPC.
- [x] Account-scoped local caches, offline pending changes, consent controls and Google sign-in UI.
- [x] Supabase Edge Function deployed with an OpenRouter free-model adapter and approval-only proposed actions.
- [x] Auth recovery UI, Google account chooser and a service-worker update strategy.
- [ ] Confirm Google OAuth client and Supabase provider configuration with a full real sign-in/return.
- [ ] Verify same-account data sync on two physical devices, isolation across accounts, and conflict recovery.
- [ ] Verify authenticated inference against OpenRouter, no-permission refusal, and approval-only writes.
- [ ] Validate backup restore, logout behavior, session handling and mobile PWA installation.

## Personal workspace and mobile UX — staged increment
- [x] Dedicated My Space, ideas, project checklists, watchlist, collections, compact Quick Add, mobile navigation and additional palettes (local regression tests).
- [x] Foreground notification API, sound previews, bounded in-app ring, ongoing recurrence and calendar export (local regression checks).
- [ ] Physical Android test of install/update, notification permission/sound and offline behavior.
- [ ] Complete scheduled account-scoped web push; exact alarm-style ringing when closed requires native Android implementation and device permission checks.

## Editorial experiment and assistant recovery
- [x] Alternate device-local Editorial layout with Classic switch and shared data.
- [x] Editorial-focused navigation, daily action tabs, compact record lists and separated feature views; Classic remains unchanged.
- [ ] Verify the focused Editorial navigation and installation on physical Android hardware.
- [x] Dynamic free-only inference routing, actionable errors and explicit Local mode (regression-tested).
- [x] Bounded read-only recovery for empty or malformed free-model responses (synthetic tests).
- [ ] Real signed-in inference acceptance and selection of preferred layout.

## Mobile dashboard and goal management
- [x] Shared type scale, Home dashboard, editable targets and progress sources, reversible archiving and up to three focus pins; synthetic state regression tests.
- [ ] Confirm mobile visual comfort, account sync and PWA refresh on the user's physical Android phone.

## Blueprint visual refresh
- [x] Navy/blue/white design, local DM Sans, compact dashboard and directional app icon.
- [x] Consolidate to Blueprint light and Atlantic dark, with shared outline icons and responsive spacing.
- [ ] Confirm visual comfort and launcher icon refresh on a physical Android phone.

## Projects, UPSC & focused workflows (v0.3.x)
- [x] Dedicated Projects workspace with goal/quarter roadmap linking, focus timer launch, and time logging.
- [x] Dedicated UPSC CSE 2027 workspace with countdown dates, 7-day study chart, paper-wise progress bars, and syllabus delete.
- [x] Roadmap ↔ Goals alignment blending milestones and active goals by month and quarter.
- [x] Focus Mode open-ended Stopwatch, Stop & save, and optional Task/Project/UPSC session linking.
- [x] Cross-app Command Search (`Ctrl/Cmd + K` / `/`).
- [x] Windows-safe `fileURLToPath` paths for `scripts/build.mjs` and test runners.

## v0.4.0 — Reliability and mobile (not shipped; issues #2 and #3)
- [ ] Account deletion, privacy/retention policy and secure shared-device handling.
- [ ] Per-record sync and deterministic conflict merging, rather than choosing entire snapshots.
- [ ] Push delivery backend, scheduler, timezone diagnostics and app-closed reminders.
- [ ] Automated browser E2E coverage, accessibility audit and real device matrix.
- [ ] Reliable SMTP for public email/password accounts, if that sign-in path remains offered.

## v0.5.0 — Audited AI agent (not shipped; issue #4)
- [ ] Multi-step planning, tool-specific approvals, receipts, audit history and undo.
- [ ] Explicit preview of selected records before sharing with any model provider.
- [ ] Cross-account and prompt-injection integration tests, personalization and conversational history.
- [ ] Operational limits and provider privacy controls for free/paid models.

## Future — Native apps
Native Android/iOS wrappers remain optional after mobile and notification requirements have been established. The canonical live platform is the Vercel-hosted PWA, not GitHub Pages.
