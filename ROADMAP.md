# FORWARD 2027 — Roadmap

## v0.1.0 — Offline-first baseline (shipped)
Goals, habit tracker, journal, wellness, finance, planning, focus and local backups.

## v0.2.0 — Responsive Notes and Companion (shipped)
Responsive tablet/phone layouts, a searchable notes workspace, theme palettes, privacy settings and offline command assistant.

## v0.3.0 — Cloud and LLM integration (code prepared; backend deployment pending)
- [x] Public config injection in a deployable static build.
- [x] Email sign-up, sign-in and email-link UI using Supabase Auth SDK.
- [x] Account-specific local caching and server-synchronized snapshot adapter.
- [x] RLS migration with revision-checked writes and conflict handling.
- [x] Pending offline-change tracking, account isolation and consent toggles.
- [x] Supabase Edge Function source for authenticated, cost-limited AI queries.
- [x] Validated AI action proposals with explicit approval gates.
- [x] Vercel config and GitHub Pages workflow with public build variables.
- [ ] Provision live Supabase database and apply migration.
- [ ] Deploy Edge Function and configure model API key and allowed origins.
- [ ] Deploy and verify reachable HTTPS site on phone and laptop.
- [ ] Complete real multi-device / cross-account security acceptance tests.

## v0.4.0 — Reliability and notifications (not shipped)
- [ ] Per-entity storage and data migration from JSON snapshots, true conflict merges.
- [ ] Push subscriptions, scheduler, notification preferences and delivery audit.
- [ ] Comprehensive browser E2E testing, accessibility audit, iOS/Android device matrix.
- [ ] Full account deletion and data retention controls.
- [ ] Improved auth recovery and secure shared-device handling.

## v0.5.0 — Rich AI agent (not shipped)
- [ ] Multi-step task planning and safer delegated tool execution with audit history and undo.
- [ ] User-selected context retrieval and explicit record-sharing preview.
- [ ] Personalized weekly planning, pattern detection and smart review prompts.
- [ ] Tool-specific permissions and higher-risk action approvals.
- [ ] Optional long-term preferences and multi-device conversation history.

## Future — Native clients (not shipped)
Shared web UI packaged in Android/iOS wrappers only after secure mobile QA, background notification requirements and app-store compliance are understood.
