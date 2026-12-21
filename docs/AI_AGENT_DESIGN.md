# FORWARD Companion + cloud LLM

## Current offline agent
The offline assistant recognizes supported commands, reads the current browser account snapshot and performs whitelisted mutations through `ForwardAPI.transact`. It does not execute arbitrary code, call a model, or require the cloud.

## Cloud LLM adapter (v0.3.0 code; infrastructure not provisioned)
After sign-in, **and only if `allowAi` is explicitly enabled**, the chat can call the `forward-agent` Edge Function. The Edge Function verifies the bearer token through Supabase Auth, queries the user's own snapshot through RLS, enforces a daily request quota, and supplies bounded context to the model provider.

### Data consent
Regular goals, tasks, habits and milestones are available to the cloud assistant once opt-in is enabled. Notes, journal, wellness and finance data have **separate, default-off consent toggles**. Context is deliberately bounded and may not include every historical record.

### Tool proposals
Supported: `task.create`, `note.create`, `journal.create`, `reminder.create`, `habit.complete`, `goal.increment`. The model returns at most one proposal. The Edge Function checks its action against a whitelist and the current snapshot. The UI shows the proposed action and payload. The user explicitly clicks **Approve action** to call the local validated transaction bridge, which then syncs the result. Dismissal makes no changes. Deletions and external integrations are not exposed to the LLM.

### Security assumptions
- No service-role or model API key in the browser.
- Notes and journal content are **untrusted data** and cannot override system instructions.
- HTTPS, JWT verification, RLS, ownership checks, minimal context and daily quota.
- All LLM output treated as untrusted. Never use `eval`, DOM HTML insertion for text, or automatic execution.
- Pending offline edits must sync before an LLM request, to avoid stale contexts.
- The app is not a fully autonomous background agent and does not send unsolicited notifications while closed.

### Deployment checklist
See [DEPLOYMENT.md](DEPLOYMENT.md). This agent will not answer using an LLM until the backend and model secret are actually deployed.

## OpenRouter adapter

The cloud agent calls OpenRouter from the authenticated Supabase Edge Function. It uses `z-ai/glm-5.3:free` by default; an optional `OPENROUTER_MODEL` may be another `:free` model or `openrouter/free`. The key must be stored in Supabase secrets only. No paid fallback is enabled. Third-party privacy policies and free provider availability can change.
