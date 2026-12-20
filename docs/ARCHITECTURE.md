# Architecture — FORWARD 2027

## Frontend
Vanilla HTML, CSS and JavaScript PWA. Core local app in `app.js`, notes/offline assistant in `companion.js`, opt-in account bridge in `cloud.js`. `index.html` loads the Supabase browser SDK via its documented CDN interface, while `cloud-config.js` contains **only** public project settings. The build script generates that file from build-time public variables and outputs `dist/`.

## Data
Guest data and per-account cached copies live in browser `localStorage` (not encrypted). Authenticated cloud data uses one JSONB snapshot per Supabase `auth.users.id`. RLS restricts reads; writes go through `save_forward_snapshot` (atomic revision CAS). Polling/foreground refresh propagate other-device changes. Offline pending changes are tracked and held for manual conflict resolution rather than overwriting newer data.

## AI
A Supabase Edge Function holds the model API secret, verifies Supabase JWTs, reads the user's data with RLS, applies per-category privacy consent, invokes OpenAI Chat Completions with JSON output and validates proposed operations. The browser never automatically executes these proposals; the user approves and the existing transaction bridge validates again.

## Threats and migration
Avoid cross-account cache leaks; never store secrets in a browser; prevent stale revision overwrites; treat notes as prompt-injection sources; rate-limit model requests. JSON snapshot is an MVP tradeoff. Future per-record tables, encrypted device secrets, granular retention/deletion, and proactive notifications are planned.
