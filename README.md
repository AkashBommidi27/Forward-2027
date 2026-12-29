# FORWARD 2027 ✳

> **Live web app:** https://forward-2027.vercel.app — Vercel is the **only configured production host**. Supabase Auth, an account-scoped database, and the OpenRouter Edge Function are deployed. Google OAuth login, two-device synchronization, and a real model response still require end-to-end verification. Follow [production acceptance #7](https://github.com/AkashBommidi27/Forward-2027/issues/7).

**Your year, intentionally.** A responsive, offline-first personal growth companion for goals, habits, notes, health, finances, productivity, and reflection.

![FORWARD desktop dashboard](docs/images/desktop.png)

> **Release:** v0.3.x integration deployed, **not yet production-accepted**. Local features work; cloud/AI infrastructure exists, but real sign-in, data sync and inference must pass the checklist before claims of end-to-end operation. See [Deployment](docs/DEPLOYMENT.md).

## Visual design — Blueprint, Classic and Streamlined

**Blueprint** is the new default: a white workspace, navy heading, four blue-tinted tiles, DM Sans typography (bundled locally under SIL OFL 1.1), and a directional-fold app icon. It defaults to light; choose dark or system appearance in Settings. Classic and Streamlined are still available and retain their prior account theme and custom accent controls. All three layouts use the same records, routes and functionality. On mobile, body text and fields use 16px with 14px controls/supporting text. Choose a design in Settings → Workspace design (or open `/?design=blueprint`, `/?design=classic`, or `/?design=streamlined`). Layout and Blueprint theme preferences are device-local; they do not change account snapshots.

Home displays tasks due, habit completion, goal progress and deep work today, plus a single Daily Challenge entry, up to four priorities and habits, up to three focus/approaching goals and the next reminder. Full lists remain in their dedicated views. See [the design contract](docs/DESIGN_SYSTEM.md).

### Manage your goals

All starter goals are yours to edit or remove. Choose a meaningful name, target, unit, next action and optional deadline, and a progress source: manual, linked habit or weekly reviews. Pin up to three unfinished goals to Home. Archive a goal to remove it from the active plan without deleting it; restore from Archived anytime. Reached targets move to Done automatically. Delete remains a separate confirmed, permanent action. Archived goals are excluded from dashboard and insights progress. All changes use the existing v1 local backup and account snapshots, so old goals and check-ins are preserved.


## App features

| Area | Availability |
| --- | --- |
| Goal dashboard, milestones and 2027 roadmap | Working locally |
| Daily habits and consistency views | Working locally |
| Planner, tasks and reminders | Working locally |
| Notes: search, tags, pin, edit and delete | Working locally |
| My Space: ideas, projects with checklists, watchlist and personal collections | Local-first; included in existing backups/account snapshots |
| Reminders with phone notifications and optional in-app chime/ring | App-open only; background push not shipped |
| Journal and weekly reviews | Working locally |
| Wellness, finance and focus timer | Working locally |
| Light/dark/system themes and accent colors | Working locally |
| JSON backup/restore and installable PWA | Working locally |
| Deterministic offline command assistant | Working locally |
| Account-specific sync and Google OAuth UI | Supabase backend deployed; **OAuth and two-device acceptance pending** |
| AI assistant with opt-in data sharing and approval gates | OpenRouter Edge Function deployed; **real inference unverified** |
| Native iOS/Android store apps, app-closed push notifications | **Not shipped** |

<img src="docs/images/mobile.png" alt="FORWARD responsive phone preview" width="320" />

## My Space and mobile

- Capture an idea in **My Space → Ideas**; promote a promising idea into a project without deleting the original.
- Use **Projects** for outcomes, status, target dates, next steps and a checklist. Use **Watchlist** for films, series, books and courses, and **Collections** for named personal lists (e.g. travel, purchases, resources).
- Classic retains Quick Add and its original navigation. Editorial uses contextual Add buttons and the Today, Planner, My Space and More destinations; notes appear as a My Space tab.
- Install through Android Chrome's menu (Install app / Add to Home screen). Keep using the same HTTPS URL; open online and restart or refresh after saving edits to pick up a new release.
- Reminders support dates outside 2027. Recurrences continue until paused or deleted. Phone alerts use the service-worker notification method; enable permission on the device. Test chime/ring to unlock audio for the current open session. Ring stops after 15 seconds or on Stop ring. Android controls system sound and permission; closed-app push and exact alarms are not implemented. Export to calendar for external notifications, or use Android Clock for a critical alarm.

The additive `workspaceItems` records share the existing v1 storage/backup and account snapshot path; they are not shared with the LLM. Real multi-device and Android device acceptance are still outstanding.

## Local development

```bash
# Python 3 is sufficient; no npm package installation is needed for app runtime
python -m http.server 8000
# open http://localhost:8000

# Node 22 for tests and production static build
npm run check
npm run build
```

When cloud variables are absent, `npm run build` intentionally creates a **local-only** app and labels it accordingly. The website can still be used offline, but there is no account sync or remote AI.

## Publish a working account-backed app

Read **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** for the full checklist:

1. Provision Supabase Auth/PostgreSQL, apply [migration](supabase/migrations/20261221000100_forward_cloud.sql).
2. Deploy [forward-agent Edge Function](supabase/functions/forward-agent/index.ts); configure server-only `OPENROUTER_API_KEY`, optional `OPENROUTER_MODEL` (defaults to the dynamic free router, `openrouter/free`), and allowed origins.
3. Deploy web frontend to **Vercel** with public `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` build variables. This repository does **not** publish to GitHub Pages.
4. Test same-account sync, account isolation, AI consent, approval-only mutations and mobile installation on real devices.

> The public Supabase *publishable* key may appear in the built frontend. **Never** publish your OpenRouter API key, Supabase secret/service-role key, OAuth client secret or real personal records.

## Account and sync design

Users are isolated by Supabase Auth and database RLS. Saves use revision-checked RPC calls; simultaneous writes cannot silently overwrite newer cloud data. An unresolved conflict blocks uploads until a user chooses a version. Pending offline changes are cached on the original browser. The app polls for other-device changes and refreshes on focus. **Same account on several devices** can sync after deployment; unrelated accounts **do not share data**.

## Agent architecture

- **Offline Companion:** rule-based commands continue working without an account.
- **Cloud LLM:** requires sign-in, explicit consent, configured Edge Function and a model API key on the server. The server verifies user identity, reads only that user's data through RLS, redacts nonconsented categories and caps requests.
- **Actions:** the model may propose a limited, validated operation; the user must click **Approve action** before the client mutates records. No autonomous deletions or unsupervised access to external services.
- **Limits:** not a continuously running background agent; context is bounded, and model calls can incur cost.

## Security and privacy

See [SECURITY.md](SECURITY.md). Browser cache and JSON exports may contain highly sensitive information and are **not encrypted at rest**. Use a trusted device, back up privately, and do not put secrets in notes or GitHub. The database migration restricts cross-account access. There are no trackers in the app's source; third-party hosting and CDN providers may have their own logs.

## Project map

```text
index.html                Web app shell
app.js, companion.js       Local state and offline commands
cloud.js                  Account authentication and guarded sync
cloud-config.js           Empty public config for local development
app.css, enhancements.css UI styles and responsive behavior
sw.js, manifest.webmanifest, icons   PWA shell
scripts/build.mjs         Static deployment build (public vars only)
supabase/migrations/      Per-user RLS and revision-checked write RPC
supabase/functions/       Authenticated, consent-aware LLM endpoint
.github/workflows/        Continuous validation (Vercel deploys from GitHub)
tests/                    Node-based automated tests
docs/                     Architecture, operations, product decisions
```

## Development and governance

- [ROADMAP.md](ROADMAP.md) — delivery sequence and outstanding work.
- [AGENTS.md](AGENTS.md) — instructions for human and AI contributors.
- [CHANGELOG.md](CHANGELOG.md) — release history.
- [CONTRIBUTING.md](CONTRIBUTING.md) — workflow and tests.
- [docs/AI_AGENT_DESIGN.md](docs/AI_AGENT_DESIGN.md) — agent controls and limitations.
- [docs/MOBILE_STRATEGY.md](docs/MOBILE_STRATEGY.md) — responsive web, PWA and native-app strategy.

**License:** All rights reserved unless a license is explicitly added.

**No-domain sign-in option:** FORWARD includes a `Continue with Google` button. It requires a one-time Google OAuth client configured in Supabase, but **no custom domain, SMTP service, or FORWARD confirmation emails**. See [Google OAuth setup](docs/DEPLOYMENT.md#google-sign-in-without-a-custom-domain-recommended). Email/password recovery still requires reliable SMTP.

### Streamlined workspace, voice and files
The former Editorial comparison is now Streamlined. Open `?design=streamlined` or choose it in Settings; the old Editorial link aliases it. Classic retains its original layout. Both use the same records, light/dark settings and accent palettes.

In Ask FORWARD, the microphone dictates into the text field for review before sending; Read reply aloud uses the device speech engine. Browser dictation may process audio remotely and is not available in all browsers. Android keyboard dictation is a fallback.

My Space → Files stores attachments and voice notes in a private Supabase bucket. Signed-in storage is limited to 6 MiB per supported file; voice recording stops at five minutes. Guests can record and download, but must sign in to upload. Files are listed, downloaded and deleted only within the authenticated account's folder. Files are never attached to assistant AI requests. Download originals separately from JSON backups; deleting a linked record does not delete its file. Apply the migration in `supabase/migrations/20261221124957_forward_private_files.sql` on a new backend before using the feature. No public bucket or service-role key is required.

### Daily Challenge

Open **Daily Challenge** from Home or More. Choose a topic and a daily time (India Standard Time); save the preferences. From January 1, 2027, exactly one scheduled question per day is available, with feedback, accuracy, a participation streak, and a review queue. A preview is available before launch and does not affect statistics. Seven curated topics contain 30 questions each; the bank cycles for review, aptitude is generated deterministically, and Mixed rotates categories. This feature does not require Cloud AI.

Signed-in Android Chrome users may opt in to push on each device. The five-minute Supabase scheduler only dispatches when an unanswered question is due; it attempts once per subscribed device per day. Notification delivery may be delayed or blocked by the OS, browser, network, or permission settings. This is not an exact ringing alarm. Use Calendar reminder to export a recurring notification if push is unavailable. Changing the time requires re-importing the calendar event and removing the old one.

Backend migration `20261221155930_forward_daily_challenge_push.sql` adds private RLS-protected device subscriptions, signed cron dispatch and service-role-only RPCs. The Edge Function `forward-daily-push` uses the matching question bank (checked by tests). Deploy with JWT verification disabled because it validates a short-lived HMAC from Cron instead; keep the signing and VAPID private keys only in Vault. For a new environment generate a new P-256 VAPID pair, replace the public key in the client and function, provision `forward_daily_vapid_private` in Vault, and configure scheduler URL and public website subject for the environment. Never commit private keys.
