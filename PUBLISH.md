# Publishing FORWARD 2027

**Canonical production website:** https://forward-2027.vercel.app

**Production pipeline:** GitHub `main` → Vercel (automatic). GitHub Actions runs `npm run check` as a required quality gate. GitHub Pages is **not configured**, and the unused automatic Pages deployment workflow was removed after recurring `actions/configure-pages` failures (404: site not enabled). Do not assume the `github.io` URL works.

## Development and release

1. Work on a dedicated branch and open a PR against `main`.
2. Run `npm run check` and `npm run build` locally and verify any changed UI flows in a browser.
3. Merge after CI succeeds. Vercel automatically builds `dist/` from `vercel.json` and publishes the production URL.
4. Check the resulting deployment status and test the live app. **A READY deployment only verifies hosting, not login, cross-device sync or LLM success.**

## Cloud configuration

In Vercel, configure the **public** `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` environment variables. In Supabase, the project must have the account-scoped schema, RLS and `forward-agent` function deployed. Store `OPENROUTER_API_KEY` only in Supabase Edge Function secrets; never commit secrets to GitHub or put them in frontend environment variables.

For email confirmation and Google OAuth, ensure Supabase Auth Site URL and allowed redirect URLs point to `https://forward-2027.vercel.app`. Google OAuth also needs a Google Cloud client and correct Supabase callback; email/password recovery requires an email provider for reliable public delivery. See [the complete deployment guide](docs/DEPLOYMENT.md) and [production acceptance checklist](https://github.com/AkashBommidi27/Forward-2027/issues/7).

## Local preview

```bash
python -m http.server 8000
# local-only: http://localhost:8000
npm run check
npm run build
```

Without cloud settings the build intentionally falls back to local-only behavior. Back up existing guest records before switching account identities.
