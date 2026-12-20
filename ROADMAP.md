# Product roadmap

**Vision:** Make FORWARD a dependable, privacy-conscious personal companion that helps users plan deliberately, act consistently, review honestly, and improve over time.

This document distinguishes **implemented functionality** from **proposed work**. Priorities are directional and can change after testing or user feedback; dates are deliberately not promised.

## ✅ v0.1.0 — Working local-first prototype

- [x] Responsive dashboard with dark and light themes
- [x] Goals, targets, milestones, and an editable 2027 plan
- [x] Habits, daily check-ins, history, streaks and heatmaps
- [x] Tasks and month-view calendar
- [x] Journal and weekly reflections
- [x] Wellness logs and personal finance tracking
- [x] Focus timer and progress insights
- [x] Browser-open reminders and `.ics` calendar export
- [x] Local storage and JSON backup/restore
- [x] Offline-capable PWA assets and install metadata

## ✅ v0.2.0 — Web-first interface, local notes, and assistant foundation

- [x] Responsive layouts checked at 320px, 390px, 768px and 1440px
- [x] Dedicated Notes workspace with search, edit, pin, tags and delete confirmation
- [x] Local Companion command panel with guarded actions and no external APIs
- [x] Device-following theme, four accent palettes, motion and privacy-curtain preferences
- [x] Content Security Policy, data validation and expanded regression tests
- [x] Explicit disclosure of no login, cloud sync or LLM backend

## 🔜 v0.2.1 — Reliability and usability

- [ ] Add automated tests for data model, streak logic, tasks and dates
- [ ] Versioned local-storage schema and safe backup migration strategy
- [ ] More accessible keyboard and screen-reader interaction patterns
- [ ] Make error handling and recovery clearer
- [ ] Improve reminders UI, timezone handling and recurrence logic
- [ ] Test install/offline behavior across desktop and mobile browsers
- [ ] Add goal and habit archive (preserve history when priorities change)

## v0.3.0 — Long-term data safety (proposed)

- [ ] Choose the cloud-vs-local-sync architecture after privacy and cost review
- [ ] Optional account and secure authentication (if cloud sync is pursued)
- [ ] Encrypted transport, least-privilege access and backup/restore strategy
- [ ] Cross-device sync and conflict resolution
- [ ] Data export and permanent deletion flows
- [ ] Clear data retention and privacy disclosure

## v0.4.0 — Dependable accountability (proposed)

- [ ] Background reminders through an appropriate notification provider
- [ ] Personalized review prompts and adjustable notification preferences
- [ ] Weekly summary and monthly report generation
- [ ] Flexible recurring goals and habit schedules
- [ ] Multi-year planning beyond 2027

## v0.5.0 — Secure LLM agent (proposed)

- [ ] AI-assisted goal breakdown and realistic milestone planning
- [ ] Weekly reflection summaries and focus recommendations
- [ ] User-consented access to selected journal and progress data
- [ ] Provider/model configuration and cost controls
- [ ] Explicit safeguards against oversharing private health/financial data
- [ ] Ability to disable AI and use the full non-AI workflow

## Later ideas — exploration only

- Calendar integrations with explicit permissions
- Rich visual progress reports and data portability
- Mobile-native experience if PWA capabilities prove insufficient
- More advanced goal dependencies and personal productivity experiments

## Product principles

1. **Data ownership first.** No destructive schema changes without a migration and recovery path.
2. **Evidence over gamification.** Progress stats must reflect real logged activity.
3. **Low-friction daily use.** The daily experience should take minutes, not hours.
4. **No manipulative streak pressure.** Missing a day should never punish or shame a user.
5. **Local-first by default.** External data transfers must be explicit and explainable.
6. **Ship small iterations.** Every improvement should have a test and a changelog entry.

## Issue prioritization

Use GitHub issues with labels `bug`, `enhancement`, `data-safety`, `accessibility`, `documentation`, and `good-first-issue` as appropriate. Prioritize data safety defects ahead of appearance changes.
