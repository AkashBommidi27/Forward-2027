# Agent working agreement — FORWARD 2027

This is the **persistent handoff file** for coding assistants (ChatGPT, Claude Code, Cursor, Codex, and contributors). Read it at the beginning of each development session.

## Goal

Build a dependable, private, engaging personal growth companion for 2027 and beyond. The app helps users turn broad goals into planned actions, daily check-ins, monthly milestones, and honest reviews without guilt-driven engagement tricks.

## Current state

- Version: **v0.3.x integration**, with cloud infrastructure deployed but OAuth, multi-device sync and inference acceptance still outstanding.
- Stack: **HTML, CSS, vanilla JavaScript**, plus a pinned external browser Supabase SDK and a Node static build script (`npm run build`).
- Runtime: Vercel-hosted HTTPS PWA; signed-out data in browser `localStorage`, authenticated snapshots in user-scoped Supabase PostgreSQL with RLS and conflict checks.
- Entry point: `index.html` → `app.js`, `companion.js`, `cloud.js` and public `cloud-config.js`.
- Offline: `sw.js` network-first with cached fallback; `manifest.webmanifest` supports installation.
- Agent: local deterministic Companion and a Supabase Edge Function adapter to free OpenRouter models; inference requires real end-to-end testing.
- **No background push and no native store binaries**. Real Google OAuth, cross-device acceptance and AI operation remain tracked in issue #7.
- Production: **Vercel only**. GitHub Actions validates; automatic GitHub Pages deployment is retired.

## Key technical constraints

1. **Never lose user data.** Preserve backward compatibility with existing `localStorage` key `forward2027-data-v1` and `version: 1` unless implementing and testing a safe migration.
2. **Do not silently reset or overwrite data.** Export, import, or destructive operations require explicit user choices and error handling.
3. **Never hardcode personal data or secrets.** Only use synthetic test fixtures and never commit downloaded backups.
4. **Preserve privacy.** Do not add third-party scripts, analytics, network uploads, health/finance integrations, or remote inference without explicit approval and documentation.
5. **Be accurate about notifications.** Current browser reminders are best-effort while the page is open. External calendar export is a workaround, not automatic background push.
6. **Do not claim features have shipped until implemented and verified.** Mark speculative or planned features clearly in ROADMAP.
7. **Follow [`docs/GIT_WORKFLOW.md`](docs/GIT_WORKFLOW.md) and prefer small, reversible commits** and maintain basic responsiveness, accessibility and keyboard usability.
8. **Guard against XSS and unsafe interpolation.** The app uses templated DOM content; escape user-provided strings.
9. **Update documentation** with each substantial feature: README, ROADMAP and CHANGELOG.
10. **Protect offline behavior.** Test a refresh and offline load after service-worker or asset changes. Review service-worker cache naming on releases.

## Current feature map

- Goals / milestones / 2027 plan
- Scheduled habits / daily logs / consistency
- Tasks / calendar / journal / weekly reviews
- Wellness / finances / focus timer
- Insights / simple rule-based suggestions
- Browser-open reminders / `.ics` export
- JSON backup/restore / dark-light themes

## Work process for each iteration

1. Read `README.md`, `AGENTS.md`, `ROADMAP.md`, and the relevant code section.
2. Identify requested behavior, relevant state fields, edge cases and potential data loss.
3. Propose a compact implementation approach and break large features into milestones.
4. Implement the smallest functional increment with checks and documentation.
5. Run syntax checks, exercise the edited workflow, and verify existing data is not broken.
6. Summarize changed files, how to run it, actual test evidence, and any limitations.
7. Add an entry under `[Unreleased]` in `CHANGELOG.md` and update roadmap checkboxes only for verified work.

## Prioritized follow-up

1. Tests and data migration safeguards.
2. Better error handling and accessibility.
3. Reliable sync architecture and optional accounts (after privacy review).
4. Reliable background reminders.
5. Opt-in AI coaching, subject to privacy, consent and cost controls.

## Suggested user prompt for future development

> Read AGENTS.md, README.md, ROADMAP.md and CHANGELOG.md first. Help me implement [FEATURE]. Preserve existing localStorage data, avoid unnecessary dependencies, run checks, update documentation, and describe exactly what changed.


## v0.2.0 integration contract
- `companion.js` owns the Notes page, local command panel and extra preferences. Core `app.js` exposes `window.ForwardAPI` with a read-only snapshot and validated actions. Keep its operations narrow; never let prompt text become executable JavaScript.
- `enhancements.css` owns responsive styles and palette overrides. Do not break viewport widths below 390px.
- Preserve the localStorage key `forward2027-data-v1` and JSON restore for older backups. `notes` is an additive array field.
- The assistant is deterministic and local. Never describe it as a hosted LLM, fully autonomous agent, or real authentication system.
- Run `npm run check` and test the main interactions at narrow mobile/desktop viewport widths.


## Cloud/AI integration guardrails (v0.3)
- `cloud.js` must never silently overwrite newer remote revisions. Preserve `forward2027-cloud-revision:<userId>` and offline dirty markers. Use the `save_forward_snapshot` RPC; no client-side direct UPDATE to cloud snapshot rows.
- Check `auth.uid()` and RLS on all persisted account data. Never add a service-role key or model API key to static web assets, `cloud-config.js`, public build variables or tests.
- Changes to `supabase/migrations/` require migration review and cross-account access tests. An LLM may suggest, but not execute, data mutations without an explicit user approval click.
- Keep the web experience responsive and usable offline even if Supabase is unavailable. Do not mark cloud/AI live until end-to-end account sync and Edge Function deployment are observed.
- Update `docs/DEPLOYMENT.md`, `ROADMAP.md`, tests, and `CHANGELOG.md` for each release.

## Design-system ownership (v0.3.2)

- The current visual language is **Quiet Momentum**: structured navigation, calm surfaces, selective color on actions, status and metrics.
- `design-system.css` loads **after** `app.css` and `enhancements.css`; prefer modifying its shared semantic tokens instead of introducing new hardcoded overrides.
- The application uses a native system font stack; do not import third-party fonts or scripts without a privacy review.
- Preserve separately tuned dark/light themes and accent personalization. Check readable text, focus states, keyboard actions and at least 320, 390, 768 and 1440px viewports.
- Every shipped stylesheet must be listed in `index.html`, `scripts/build.mjs`, and the PWA `sw.js` cache. Bump the service-worker version when changing precached asset lists.
- The design layer must not change Supabase auth, offline storage, application behavior or consent handling. See [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

## My Space and mobile increment

- `workspaceItems` is an additive v1 array of typed idea/project/watch/collection records. Preserve old snapshots and notes. Checklist edits preserve matching completion; promotion keeps the original idea.
- Keep workspace data outside LLM context unless separately consented and reviewed. The existing snapshot sync handles the new field; no database schema migration is required.
- Reminders now allow any valid calendar date and recur until paused/deleted. System notification delivery uses service worker registration when available. Chime/ring only while open after user-enabled audio; never claim guaranteed device sound, app-closed push or native exact alarms.
- Keep the canonical PWA URL; updates must not forcibly refresh unsaved edits. Real Android acceptance remains a separate requirement.

## Editorial alternative and assistant modes
- Keep `editorial.css` scoped to its own design attribute and preserve Classic. Device-local design selection must never mutate account data.
- Cloud AI defaults to the OpenRouter free router; configured free models may fall back only to that router. Local mode is explicit and deterministic; do not present it as hosted inference.

## Editorial focused information architecture
- `editorial.js` is a presentation-only layer that partitions existing controls into accessible subviews and paginates records; never write or migrate app data from this layer. Keep the four root destinations and contextual actions rather than repeating preview cards.
- Settings extensions must mount in the Editorial account or appearance slot; Classic retains existing rendering and insertion points.

## Blueprint visual redesign (issue #31)
- Default Blueprint layout is scoped in `blueprint.css`; locally bundled DM Sans 400/700 and directional icon assets ship via the existing build. Classic and Streamlined are retired from the UI. Blueprint light and Atlantic dark are the only available themes; design/theme keys are device-local, never part of cloud snapshots. Do not change the version-1 record key or synced theme/accents for this visual change.
- Run the existing browser checks in both themes including Blueprint routes at 320/390/768/1440px and offline cache checks before production deployment. Actual Android installation and account/inference acceptance still need physical device/auth tests.

- Use the app-generated SVG outline vocabulary (window.ForwardIcons) for semantic controls. Never strip emojis from user-authored text or rewrite old habit icon metadata just for presentation. Keep long inputs, tiles and cards horizontally contained without clipping actionable controls.
