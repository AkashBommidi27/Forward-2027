# Deploy FORWARD 2027 — Web + account sync + AI

**Status:** This repository contains the frontend integration, RLS SQL migration, and Supabase Edge Function. **Connecting ChatGPT to a provider is not the same as provisioning a Supabase project or deploying a web app.** Follow the steps below or use an authorized deployment tool. Until the backend and environment are configured, the web app explicitly reports **Local only**.

## What must exist before an end-to-end launch

1. A Supabase project, its **project URL** and **publishable API key** (both safe for the frontend).
2. The migration at `supabase/migrations/20261221000100_forward_cloud.sql` applied to that project.
3. The `forward-agent` Edge Function deployed to that project.
4. A **server-side** `OPENROUTER_API_KEY` Supabase Edge Function secret and optional `OPENROUTER_MODEL` (default `z-ai/glm-5.3:free`). Only models ending in `:free` or `openrouter/free` are accepted. Free usage is rate limited and provider availability can change. **Never** expose this key in browser JavaScript or GitHub.
5. An HTTPS deployment (Vercel or GitHub Pages) with public build variables `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.
6. Correct authentication redirect URLs and Edge Function allowed origins. Once deployed, complete a real two-device sync test.

## 1. Supabase project and identity

Create a Supabase project in the Supabase Dashboard. In **Authentication → Providers**, enable email login; choose whether email confirmation is required. In **Authentication → URL Configuration**, set the hosted app origin as **Site URL** and list permitted `https://...` redirect URLs for the web origin(s). Use Google or other OAuth providers only after adding the correct OAuth credentials and redirect URLs; email login is the supported flow in this release.

Apply the SQL migration in the **SQL Editor**, or with Supabase CLI after linking the project:

```bash
supabase login
supabase link --project-ref YOUR_SUPABASE_PROJECT_REF
supabase db push
```

The migration enables RLS, limits SELECT to the logged-in user's row, prevents direct snapshot writes, and provides an optimistic-concurrency RPC. It also adds a 30-request-per-user-per-day AI quota. Audit RLS with two test users before production use.

## 2. AI Edge Function and secrets

Deploy the function:

```bash
supabase functions deploy forward-agent --project-ref YOUR_SUPABASE_PROJECT_REF
```

In **Supabase Edge Functions → Secrets**, set these server-side values (values are **not** checked into Git):

- `OPENROUTER_API_KEY` — create a key at https://openrouter.ai/settings/keys and save it only in Supabase Edge Function secrets.
- `OPENROUTER_MODEL` — optional, defaults to `z-ai/glm-5.3:free`. You can use `openrouter/free` to route to another free model.
- `ALLOWED_ORIGINS` — comma-separated HTTPS origins, e.g. your Vercel project URL, custom domain, and/or GitHub Pages origin.
- `SUPABASE_PUBLISHABLE_KEY` — the project's public publishable key **if the function environment does not provide a compatible key automatically**. The endpoint validates each caller's Supabase access token with Auth and reads through RLS. Never use a service-role key here.

**Security:** The `verify_jwt = false` setting is necessary for some newer publishable key setups; it does **not** make the API public: the function calls `auth.getUser(bearerToken)` and rejects unauthenticated requests. Calls use short, consent-gated context. AI-suggested mutations are never automatically executed; the UI requires an explicit click to approve one supported action.

## 3A. Publish on Vercel (preferred for managed deployment)

Import the GitHub repository `AkashBommidi27/Forward-2027` into a Vercel project. The repository has `vercel.json` with build command `npm run build` and output directory `dist`. In Vercel **Project Settings → Environment Variables**, add:

```text
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
```

Redeploy after setting these variables. **Do not** configure `OPENROUTER_API_KEY` in Vercel: it belongs in the Supabase Edge Function secrets above. Whitelist the resulting Vercel HTTPS origin in `ALLOWED_ORIGINS` and in Supabase Auth redirects.

## 3B. GitHub Pages (alternative)

At **Settings → Pages** on GitHub, choose **GitHub Actions** as the source. The workflow `.github/workflows/deploy-pages.yml` builds and publishes `dist` on `main` pushes. Set repository **Settings → Secrets and variables → Actions → Variables**:

```text
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
```

These are public config values, **not** confidential keys. The expected Pages URL for this repo is `https://akashbommidi27.github.io/Forward-2027/`, but use it only after Pages reports a successful deployment. If Pages is not enabled, the workflow may fail; an Actions file alone does not activate a live website.

## 4. Account sync acceptance tests (mandatory before announcing live sync)

1. Open **the same HTTPS URL** on a laptop and phone. Create a user with email confirmation if enabled.
2. Sign in on both devices **to the same account**. Create a note, a task, and a goal update on the laptop.
3. Confirm the header reads **Synced ✓**. On the phone, refresh or leave the tab visible up to 25 seconds. Verify all changes appear.
4. Reverse the direction: create a note on phone and verify on laptop.
5. Repeat with two **different accounts** and verify neither account can access the other's records.
6. Simulate offline edits on one device, then reconnect; verify no silent overwrites. For concurrent edits, confirm a conflict warning and preserve a JSON backup before resolving.
7. Confirm AI requests fail without sign-in or consent. Enable consent, ask an AI question, and approve a test action. Verify the action is applied only after approval and is then synced.
8. Check account logout, mobile PWA installation, backup/restore, GitHub CI, and invalid permissions.

## Cross-device behavior and limitations

- **Same user account, multiple devices:** synchronized after successful cloud setup. Different accounts are intentionally isolated, not automatically shared.
- **Offline:** this remains a local-first app; pending edits sync after reconnect, with manual conflict resolution instead of silent overwrites.
- **Data migrations:** a single JSON snapshot per user is a pragmatic MVP compromise. Large-scale multi-user production should evolve toward per-entity versioned rows, transactional updates and reliable conflict merging.
- **Background reminders:** the browser's calendar `.ics` export is still the reliable option while the app is closed; a push server and native notifications are **not** implemented.
- **Mobile:** installable PWA on supported browsers; **not** a separately published Android/iOS store application.
- **Privacy:** per-account browser cache is **not** encrypted at rest; use trusted devices, keep exports private, and never commit real personal data to GitHub.
- **Provider operation:** hosting, Supabase and model usage can incur charges. Billing, quotas, backups and incident response are the operator's responsibility.

## Troubleshooting

- **Local only:** missing `SUPABASE_URL` or `SUPABASE_PUBLISHABLE_KEY` at build time, or the static deployment has not been rebuilt.
- **Cloud SDK unavailable:** browser cannot load the Supabase CDN. Check network and content security settings.
- **Permission denied / RLS:** apply migration and verify the account is authenticated.
- **Conflict:** export JSON backup, then choose which version to keep in Settings. Never force-overwrite automatically.
- **AI endpoint unavailable:** check Edge Function deployment, API key secret, allowed origin, model access and function logs.
- **Different data on devices:** check both devices use the **same site origin and same authenticated account**, and that sync status says **Synced ✓**.
