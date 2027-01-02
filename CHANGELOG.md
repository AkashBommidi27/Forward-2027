## 2027-01-02 — Merge My Goals & 2027 Roadmap into 2027 Plan

- Merged `My Goals` and `2027 Roadmap` into one sidebar tab: **`2027 Plan`** with two clean sub-tabs: **`Timeline`** (Q1–Q4 & Jan–Dec roadmap with monthly milestones, due goals, and linked projects) and **`Goals`** (Active / Done / Archived filters, auto-tracking, and up to 3 Home focus pins).
- Preserved `#goals` and `#roadmap` as route aliases opening the matching sub-tab directly; zero data schema changes. Updated browser smoke tests (`#nav-main` count `8`) and bumped PWA cache to `forward-2027-v22`.

## 2027-01-02 — Favorites tab, Learning tracker & per-task 6-tone alarms

- Added a dedicated **Favorites** tab (`WORKSPACE → Favorites`) with custom user-created labels/sections (Movies, Songs, Books, Places, or any label), `0–10` ratings (`0.5` steps), creator/artist, notes, links, pinned all-time favorites, search, and sort controls (stored additively in `workspaceItems` as `kind: 'favorite'`).
- Added a dedicated **Learning** tab (`BUILD & PREPARE → Learning`) beside Projects and UPSC with custom domains, status filters (`Want to learn`, `Learning`, `Practicing`, `Learned`), checklists, resource links, optional Goal linking, manual time logging, and **Focus Mode** stopwatch/timer linking (additive `learningItems` array).
- Added **per-task alarms** (enable toggle, time, tone selector + preview, bell badge on every task row) and **6 distinct offline synthesized Web Audio tones** (`Gentle chime`, `Classic bell`, `Morning sunrise`, `Digital pulse`, `Warm marimba`, `Classic ring`) shared across Tasks and Reminders, with vibration & Stop-alarm banner when open and `.ics` calendar export including task alarms for closed-app OS alerts.
- Added Favorites & Learning to Command Search (`Ctrl+K`), kept existing `My Space` items untouched, and bumped PWA cache to `forward-2027-v21`.

## 2027-01-02 — Daily quote & fact spark on Home

- Added `daily-sparks.js` with **463 unique, multi-domain facts and documented quotes** (308 facts + 155 quotes across 26 fields including Mathematics, Physics, Computer Science, Polity, History, Economics, Biology, Neuroscience, Astrophysics, Philosophy, Engineering, and Strategy).
- Every day of 2027 displays a distinct entry inside the Home hero card with a non-repeating **Another** button (device-local seen history, zero cloud snapshot changes). Bumped PWA cache to `forward-2027-v20`.

## 2027-01-02 — Keep Journal months collapsed until selected

- Journal month groups now default to **collapsed** when no search, month, or mood filter is active, so no entry stays open until you click a month or pick a filter.
- Added **Expand all** / **Collapse all** controls in the Journal count row (Collapse all also resets active filters) and clarified the default month option as **All months (collapsed)**. Bumped PWA cache to `forward-2027-v19`.

## 2027-01-02 — Journal drafts, timeline, attachments (with video) & topbar year progress

- Auto-saved Journal drafts (`forward2027-journal-draft-v1`, scoped per account): clicking outside or pressing `Escape` saves your writing instead of discarding it, and displays a Draft card on `#journal` with **Continue writing** and **Discard draft**.
- Fixed sticky Journal search state by resetting transient tab search/filters when switching tabs (while preserving Command Search jumps) and added a **Clear** button.
- Grouped Journal entries chronologically by **Month & Year** (latest month expanded, older months collapsible) with **Month** and **Mood** filters alongside keyword search.
- Added inline **Attach file / Record voice** controls inside the Journal editor and inline previews (image, audio, video, download, delete) on entry cards reusing the private `forward-files` bucket. Added migration `20270102000100_forward_files_video.sql` enabling `video/mp4`, `video/webm`, and `video/quicktime` with a 25 MB bucket cap (non-videos remain capped at 6 MB).
- Added today's date + **2027 year progress bar** directly in the topbar (`#header-date-wrap` on desktop, compact pill on tablet, and a `2px` edge progress strip across all widths). Bumped PWA cache to `forward-2027-v18`.

## 2027-01-02 — Roadmap/Goals alignment, Focus stopwatch, UPSC analytics, Project time & Command search

- Aligned the 2027 Roadmap with active goals (by 2027 deadline month/quarter, plus an ongoing section for undated goals) and linked projects; quarter completion now blends milestones and goals.
- Upgraded Focus Mode with an open-ended Stopwatch mode, **Stop & save** logging (30+ seconds), and optional linking to open Tasks, Projects (accumulating `loggedMinutes`), or UPSC study sessions (auto-logged to `upsc.studyLogs` without double-counting).
- Added UPSC Prelims/Mains countdown cards with editable dates, a 7-day study bar chart vs. daily pace target, paper-wise syllabus progress bars, a Syllabus topic Delete button, and a Focus timer shortcut.
- Added Project linking to Roadmap goals/quarters, Focus and manual **Log time** actions, and linked-project chips on Goal cards.
- Added a keyboard-accessible cross-app Command Search palette (`Ctrl+K` / `Cmd+K` / `/` or topbar Search button) across screens, goals, projects, tasks, notes, My Space, habits, and UPSC records.
- Cleaned up mobile habit `.check-button` sizing (`32×32px`), removed redundant overridden mobile goal CSS, added `search` and `refresh-cw` SVG icons, fixed Windows `fileURLToPath` paths in `scripts/build.mjs` and tests, and bumped PWA cache to `forward-2027-v17`.

## 2026-12-31 — Projects and UPSC workspaces

- Added a dedicated Projects tab with status filters, search, project type, tech stack, repository/demo links, milestones, target dates and next actions. Existing project records remain intact and move out of the My Space list to avoid duplicate views.
- Added a dedicated UPSC CSE 2027 workspace with a broad editable syllabus starter (including Mathematics optional), study-time logging and weekly targets, current-affairs notes, PYQ/mock score tracking, answer-writing logs and spaced revision.
- Added CRUD flows and backup-compatible local data normalization for UPSC records; all new data follows the existing app storage/sync snapshot.
- Reworked mobile goal rows so title/progress occupy the full width, action controls wrap instead of squeezing content, and task checkboxes are visually compact.
- Added responsive layouts for Projects and UPSC and bumped the PWA cache to v16.

# Changelog

## [Unreleased] — Blueprint polish and Atlantic dark

- Removed duplicate dashboard metric tiles and redundant empty-state actions.
- Made goal editing explicit from Home and clearer on every goal card.
- Reworked reminder controls for natural text wrapping and small screens.
- Flattened repeated mobile card surfaces, improved My Space search layout, and removed repeated empty-state counts.

- Retired Classic and Streamlined selection. One Blueprint layout, two immediate device-local choices: light and Atlantic dark. Old layout links resolve to Blueprint without rewriting account records or removing synced preferences.
- Replaced system emoji and decorative symbols with a shared, accessible outline icon vocabulary. Existing habit metadata and user-authored text remain intact; habit icons use descriptive options rather than raw emojis.
- Tightened borders, tiles, form spacing, action groups, long record wrapping, money rows and assistant controls in both themes. Expanded responsive regressions to both themes, four viewport widths, dialogs, and long synthetic records.
- Cache v15 refreshes the PWA assets while retaining the canonical install URL and record storage keys.

## [Unreleased] — Blueprint

- Approved Blueprint appearance: navy header, white navigation, individually tinted blue dashboard tiles, compact hierarchy, locally bundled DM Sans, and the directional-fold app/favicons. Responsive styling is scoped to Blueprint.
- Blueprint is the new default device-local design; Classic and Streamlined are still selectable. Blueprint light/dark/system preference is separate from the existing synced theme and accents. Existing v1 records, storage keys, cloud services, routes and notification logic are unchanged.
- Cache v13 includes Blueprint CSS and both local font weights. Browser checks cover 320, 390, 768 and 1440px and cached offline loading.

## [Unreleased] — Readable mobile dashboard and manageable goals

- Shared responsive typography: consistent text, metadata, fields and touch controls in Classic and Streamlined.
- Home is an action-oriented dashboard with four actionable metrics, Daily Challenge, due tasks, focus goals, habits and a single next-reminder preview. Removed the large promotional hero and repeated full-page previews from Home.
- Goals have compact rows, Active/Done/Archived filters, reversible archive/restore, up to three focus pins, editable progress source, target, deadline and next action. Existing goals, linked check-ins, sync and backup schema remain intact. Cache v12.

## [Unreleased] — Daily Challenge

- One deterministic daily multiple-choice challenge starting 1 January 2027 (India time), nine topic choices, saved schedule, answer explanations, streaks, accuracy and mistake review. Curated offline question bank; no Cloud AI dependency.
- Optional Android Chrome Web Push via account-scoped subscriptions, minute-window scheduling, private signing credentials and daily delivery deduplication. Calendar fallback; physical device delivery not yet verified.
- Existing Classic and Streamlined layouts, records, and backup schema retained. Cache v10.

## [Unreleased] — Empty free-model recovery

- The Edge Function automatically retries an empty or malformed successful free-model response once using a simpler, read-only prompt and a larger low-reasoning output budget. No paid models, expanded data sharing, or additional app actions.
- Logs only allowlisted finish reasons and attempt type; no prompt or answer content. Explicit refusals and provider rate-limit/access errors are not retried.

## [Unreleased] — Focused Editorial workspace

- Editorial only: four destinations, Today task/habit tabs, My Space category tabs including Notes, and a compact More directory. Removed repeated dashboard previews, promotional copy, extra breadcrumbs and duplicate global actions.
- Planner, habits, roadmap, journal, wellness, money, insights, reminders, focus and settings now use focused subviews. Long lists paginate and project details expand on demand.
- Contextual forms, existing data, consent, sync, reminders and Classic stay intact. Cache v8; physical Android acceptance remains outstanding.

## [Unreleased] — Editorial workspace and assistant reliability

- Added a separate, selectable Editorial design with warm paper, ink typography, compact agenda, lists and restrained indigo controls. Classic remains available; no migration or duplicate account.
- Cloud AI uses the dynamic free router with free-only fallback for configured models, readable provider errors and timeout handling. Local mode is explicitly selectable; no silent fallback or automatic writes.
- Updated cache to v7 and cleared previous chat/proposals on account changes; real authenticated provider and Android acceptance remain outstanding.

## [Unreleased] — Personal workspace and mobile usability

- Added My Space for typed ideas, projects with persistent checklist completion, watchlist and named collections, including idea-to-project promotion that keeps the idea.
- Clickable My Space, compact focus navigation and Quick Add, mobile bottom navigation, semantic colors and Berry/Amber accent options.
- Added service-worker notifications, opt-in session sound previews, bounded in-app ring and date-independent reminders; recurring reminders continue until paused/deleted. Calendar export uses device-local scheduled times.
- Installation guidance and an update-ready notice retain the same URL and service-worker cache v6. Native alarms and scheduled background push remain unshipped.
- Preserved version-1 storage and account snapshot contract; no new backend or third-party dependencies.

## [0.3.2] — Quiet Momentum UI refinement (2026-12-21)

- Added a dedicated design-system stylesheet: cleaner typography, calmer dark/light palettes, restrained accents, consistent spacing, larger readable form and navigation labels.
- Improved desktop/tablet/phone layouts and maintained existing user theme/accents without touching authentication or stored data.
- Kept fonts local through a native platform font stack; no new remote font requests or dependencies.
- Added PWA and build integration plus visual-layer regression contracts; service-worker cache version 5.

## [Unreleased] — Repository maintenance (2026-12-21)

- Closed superseded v0.3 PR #5 without merging its stale source; the equivalent work is already represented by #6 and later fixes.
- Retired failing GitHub Pages deployment Action because Pages is not enabled and Vercel is the canonical production host.
- Corrected README, deployment, roadmap and agent instructions so cloud/AI infrastructure is not confused with verified live user journeys.
- Updated in-app storage/privacy copy to distinguish local guest data from account-synced cloud data.

## [0.3.1] — OpenRouter free LLM integration (2026-12-21)

- Switched hosted agent inference from the paid OpenAI API to OpenRouter.
- Defaults to `z-ai/glm-5.3:free` and permits `openrouter/free` as an option; no paid-model fallback.
- Preserves account-scoped context, AI consent settings, server quotas, and confirmation before actions.
- A private `OPENROUTER_API_KEY` secret must be configured before inference can be tested.

## [0.2.0] — 2026-12-21

### Added
- Dedicated Notes workspace with searchable text, tags, pins, editing, and confirmed deletion.
- Local FORWARD Companion panel with supported commands for goals, tasks, habits, notes, journal, reminders, finances, wellness, and app navigation.
- System-following appearance, Sage/Ocean/Violet/Sunset accents, privacy curtain, and reduced-motion setting.
- Mobile-specific layout refinement for narrow phones and improved keyboard focus indicators.
- Browser Content Security Policy (CSP), explicitly restricted local action API, and six assistant regression tests.

### Changed
- Preserve existing browser data with additive notes/profile fields and JSON backup compatibility.
- PWA cache now includes new application assets and uses a new cache version.
- Documented the difference between local preferences and real accounts, and between the command assistant and a future LLM agent.

### Limitations
- No secure cloud authentication, server database, multi-device sync, background push notifications, or LLM inference.
- Local storage is not encrypted; privacy curtain only obscures what is on screen.



Important user-facing changes to FORWARD 2027 will be documented here.

Format is inspired by [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions are provisional while the app is a prototype.

## [Unreleased]

### Added
- Node-based static contract tests and improved GitHub Actions validation.
- Publication guide and persistent Git workflow documentation.
- Architecture decision log for future AI-assisted development.
- Aligned the in-app version label with the prototype release number.
- Added privacy-oriented security reporting guidance and cross-platform Git line endings.

### Planned
- Automated browser tests, schema migration safeguards, and reliability improvements.

## [0.1.0] — 2026-12-21

### Added
- Original local-first 2027 planning dashboard and eight life categories.
- Goal and milestone tracking, tasks, calendar, and habit check-ins.
- Journal entries, weekly reviews, wellness and money logs.
- Focus timer, rule-based suggestions and insights.
- In-browser reminders and `.ics` calendar export.
- JSON backup/restore and CSV export for financial entries.
- PWA manifest, service worker, responsive layout, and dark/light modes.

### Known limitations
- Storage is browser-local and not synchronized across devices.
- Alerts are not reliable when the app is closed.
- No remote AI model, account system, or browser end-to-end test suite yet.

## [0.3.0] — Cloud/AI integration candidate (configuration pending)
- Added Supabase Auth sign-in and sign-up interface, public-config build pipeline, per-account local caches and revision-checked multi-device sync.
- Added RLS SQL migrations, server-side Edge Function source with verified user access, consent checks, rate limiting, and opt-in private data categories.
- Added LLM-assisted chat replies and explicit, validated action approval instead of automatic writes.
- Added Vercel static build configuration and GitHub Pages deployment workflow.
- Documented infrastructure prerequisites, operational limitations, and manual security acceptance tests. Cloud and LLM service **must not be labeled live until provisioned and verified**.

## Streamlined + media
- Replace Editorial with a compact Classic-derived view and retain existing visual preferences.
- Add user-controlled browser dictation, read-aloud, voice recordings and private files linked to saved records.
- Require a signed-in account for storage and cap each file at 6 MiB; files are excluded from AI and record backups.
