# FORWARD 2027 ✳

> **Live web app:** https://forward-2027.vercel.app (responsive PWA, Vercel production). The dedicated Supabase database and cloud client configuration are deployed. Email authentication redirects and a real cross-device acceptance test still need verification; the hosted LLM requires a server-side model key. Follow the [production checklist](https://github.com/AkashBommidi27/Forward-2027/issues/7) before treating sync/AI as fully verified.

**Your year, intentionally.** A responsive, offline-first personal growth companion for goals, habits, notes, health, finances, productivity, and reflection.

![FORWARD desktop dashboard](docs/images/desktop.png)

> **Release:** v0.3.0 integration candidate. Core local-first app is functional. Cloud sign-in, cross-device sync and secure LLM assistant have code and deployment scaffolding, but are **not active until a Supabase project, migrations, Edge Function, model key and hosted frontend are configured and tested**. See [Deployment](docs/DEPLOYMENT.md).

## App features

| Area | Availability |
| --- | --- |
| Goal dashboard, milestones and 2027 roadmap | Working locally |
| Daily habits and consistency views | Working locally |
| Planner, tasks and reminders | Working locally |
| Notes: search, tags, pin, edit and delete | Working locally |
| Journal and weekly reviews | Working locally |
| Wellness, finance and focus timer | Working locally |
| Light/dark/system themes and accent colors | Working locally |
| JSON backup/restore and installable PWA | Working locally |
| Deterministic offline command assistant | Working locally |
| Email accounts and account-specific sync | Implemented; **backend deployment required** |
| AI assistant with opt-in data sharing and approval gates | Implemented; **Edge Function and model secret required** |
| Native iOS/Android store apps, push notifications | **Not shipped** |

<img src="docs/images/mobile.png" alt="FORWARD responsive phone preview" width="320" />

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
2. Deploy [forward-agent Edge Function](supabase/functions/forward-agent/index.ts); configure server-only `OPENROUTER_API_KEY`, optional `OPENROUTER_MODEL` (defaults to free GLM 5.3), and allowed origins.
3. Deploy web frontend to Vercel or GitHub Pages with public `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` build variables.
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
.github/workflows/        Continuous validation and Pages deployment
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
