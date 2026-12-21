# Deploy FORWARD 2027 — Web + account sync + AI

**Status (2026-12-21):** Vercel production, the Supabase project, initial RLS migration, and OpenRouter Edge Function are deployed. **This does not prove a real Google OAuth session, two-device sync or a successful LLM request.** Finish [production acceptance #7](https://github.com/AkashBommidi27/Forward-2027/issues/7) before claiming end-to-end readiness. This document also describes reproducible infrastructure setup.

## What must exist before an end-to-end launch

1. A Supabase project, its **project URL** and **publishable API key** (both safe for the frontend).
2. The migration at `supabase/migrations/20261221000100_forward_cloud.sql` applied to that project.
3. The `forward-agent` Edge Function deployed to that project.
4. A **server-side** `OPENROUTER_API_KEY` Supabase Edge Function secret and optional `OPENROUTER_MODEL` (default `openrouter/free`). Only models ending in `:free` or `openrouter/free` are accepted. Free usage is rate limited and provider availability can change. **Never** expose this key in browser JavaScript or GitHub.
5. An HTTPS deployment (Vercel is the supported production host) with public build variables `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.
6. Correct authentication redirect URLs and Edge Function allowed origins. Once deployed, complete a real two-device sync test.

## 1. Supabase project and identity

Create a Supabase project in the Supabase Dashboard. In **Authentication → Providers**, enable email login; choose whether email confirmation is required. In **Authentication → URL Configuration**, set the hosted app origin as **Site URL** and list permitted `https://...` redirect URLs for the web origin(s). Google sign-in is implemented in the UI and is preferred for users without custom SMTP. It requires a configured Google OAuth client and Supabase Google provider. Email/password login is optional, but public confirmation and recovery mail need a dedicated SMTP provider.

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
- `OPENROUTER_MODEL` — optional, defaults to `openrouter/free`. An explicitly configured `:free` model receives a free-router fallback; no paid models are used.
- `ALLOWED_ORIGINS` — comma-separated HTTPS origins, e.g. the canonical Vercel project URL (and optionally your own future domain).
- `SUPABASE_PUBLISHABLE_KEY` — the project's public publishable key **if the function environment does not provide a compatible key automatically**. The endpoint validates each caller's Supabase access token with Auth and reads through RLS. Never use a service-role key here.

**Security:** The `verify_jwt = false` setting is necessary for some newer publishable key setups; it does **not** make the API public: the function calls `auth.getUser(bearerToken)` and rejects unauthenticated requests. Calls use short, consent-gated context. AI-suggested mutations are never automatically executed; the UI requires an explicit click to approve one supported action.

## 3. Publish on Vercel (canonical production)

Import the GitHub repository `AkashBommidi27/Forward-2027` into a Vercel project. The repository has `vercel.json` with build command `npm run build` and output directory `dist`. In Vercel **Project Settings → Environment Variables**, add:

```text
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
```

Redeploy after setting these variables. **Do not** configure `OPENROUTER_API_KEY` in Vercel: it belongs in the Supabase Edge Function secrets above. Whitelist the resulting Vercel HTTPS origin in `ALLOWED_ORIGINS` and in Supabase Auth redirects.

**Note:** GitHub Pages is deliberately not enabled for this repository. The old automatic Pages workflow failed before deployment and has been removed. Vercel is the supported production host.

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


## Email delivery and account recovery — required before public signup

**Supabase's default Auth email sender is for testing only.** New projects restrict sending to authorized organization/team addresses and typically allow only 2 emails/hour. A signup HTTP 200 does **not** prove delivery. Configure a custom SMTP provider for public registration, email links and password resets, and keep email confirmation enabled.

1. Create a transactional email account (for example, [Resend](https://resend.com), which has a limited free plan, or [Brevo](https://brevo.com)). For reliable public delivery, verify a sender domain you control and publish the provider's SPF/DKIM DNS records.
2. In [Supabase Authentication SMTP](https://supabase.com/dashboard/project/wyhejfjtnsqrijwhgcra/auth/smtp), turn on custom SMTP. Enter the provider's SMTP host, port, username, password, and your verified sender address. Keep passwords out of GitHub and chats.
3. In [Supabase URL Configuration](https://supabase.com/dashboard/project/wyhejfjtnsqrijwhgcra/auth/url-configuration), set `https://forward-2027.vercel.app` as the Site URL and allow its exact redirect origin. Confirm settings before testing links.
4. In [Supabase Auth Logs](https://supabase.com/dashboard/project/wyhejfjtnsqrijwhgcra/logs/auth-logs), check SMTP errors, denied recipients, failed deliveries and rate limits. Do not share user emails or reset tokens in bug reports.
5. Test registration, confirmation, ordinary password sign-in (**no email is sent on password login**), magic-link sign-in and **Forgot password → recovery email → new password**. Use a fresh testing account and one-time links; opening a consumed link again produces an invalid/expired-token message.
6. Preserve confirmed accounts; repeated signup does not create a fresh new user. Use password sign-in or a recovery link instead of deleting accounts.

Supabase dashboard access and secret-bearing SMTP configuration must be performed by an authorized project owner. Our connected database tools do not expose Auth SMTP settings. Do not disable email confirmation merely to bypass mail delivery.


## Google sign-in without a custom domain (recommended)

A custom domain or SMTP subscription is **not required** for Google OAuth. FORWARD uses its existing Vercel HTTPS URL and Supabase's Google OAuth callback. Until Google provider credentials are configured, the new Google button will fail, so finish these steps before user testing.

1. In [Google Cloud Console](https://console.cloud.google.com/), create/select a project and visit [Google Auth Platform](https://console.cloud.google.com/auth/overview).
2. Set up the application's brand, choose **External** audience (or your own test users), and request only basic `openid`, email, and profile scopes. In **Testing**, add the Google account(s) that should sign in.
3. In [Google OAuth Clients](https://console.cloud.google.com/auth/clients), create a client with type **Web application**. Under **Authorized JavaScript origins**, enter `https://forward-2027.vercel.app`.
4. Under **Authorized redirect URIs**, enter **exactly** `https://wyhejfjtnsqrijwhgcra.supabase.co/auth/v1/callback`. This is the Google → Supabase callback, **not** the Vercel URL.
5. Copy the client ID and secret **directly** into [Supabase → Authentication → Providers → Google](https://supabase.com/dashboard/project/wyhejfjtnsqrijwhgcra/auth/providers). Enable the provider and save. Do not paste the secret in a public repository or chat.
6. In [Supabase Auth URL Configuration](https://supabase.com/dashboard/project/wyhejfjtnsqrijwhgcra/auth/url-configuration), set **Site URL** to `https://forward-2027.vercel.app` and add `https://forward-2027.vercel.app` to redirect URLs.
7. On FORWARD, open Settings → Accounts and select **Continue with Google**. Verify the app returns authenticated and synced. Repeat with the same Google account on a second device.
8. If a prior email/password account contains records, export a JSON backup before changing the login method. Confirm whether the Google identity links to the existing user ID before relying on existing cloud records.

**What Google OAuth does not solve:** password-reset emails for email/password accounts still require SMTP; Google account password recovery takes place through Google, not FORWARD. Google OAuth does not require SMTP for new Google-only users. When the Google OAuth app uses Testing mode, only test users can sign in. For a broader audience, review Google Auth Platform publication requirements.

Documentation: https://supabase.com/docs/guides/auth/social-sign-in/auth-google

### My Space and Android reminder increment

No new environment variables, migrations or secrets. Confirm old guest backup compatibility, account snapshot preservation, all workspace item CRUD, compact phone navigation and update from the existing Vercel URL. Use Reminders → Enable alerts / Send test notification and test ring on a physical Android phone. The PWA remains foreground-only for scheduled reminders; the existing calendar export provides a separate calendar alert path, not web push.

### Free-model recovery
An empty/malformed successful OpenRouter response is retried once using the free router, a plain-text prompt and low reasoning effort. Fallback replies are read-only; no expanded context or paid route. Provider rate limits, access failures and content refusals are not retried. Each app request can therefore use up to two provider requests. Logs contain only known finish reasons and attempt labels, not user content.

### Mobile dashboard and goals release

The v12 PWA uses the same localStorage and account snapshots; no new database migration is required. Verify the Home and My Goals routes at 320, 390, 768 and 1440px, archive/restore and refresh persistence, goal tracking mode conversion and the Daily Challenge offline route. Check the live installed Android app online after publishing; the browser tests use synthetic guest records, not real-account acceptance.
