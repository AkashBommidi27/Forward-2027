# Publishing FORWARD 2027

The web app now has **two layers**: a responsive PWA frontend and an optional authenticated Supabase backend for sync and LLM assistance. **Uploading the static code alone does not enable cloud synchronization.**

## Full checklist

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for Supabase project setup, SQL migration, Edge Function deployment, secret configuration, Vercel/GitHub Pages deployment, and device acceptance tests.

## Quick local preview

```bash
python -m http.server 8000
# http://localhost:8000
```

The local-only app operates without credentials; users must export JSON backups for recovery.

## Production static build

```bash
# Both values are public client config. Never put a secret here.
export SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
export SUPABASE_PUBLISHABLE_KEY="YOUR_PUBLIC_KEY"
npm run check
npm run build
```

Deploy `dist/` on an HTTPS origin. When values are omitted, the generated frontend transparently displays **Local only**. The model API key must be configured solely on the Supabase Edge Function.

## Vercel

Import the repo, select the included `vercel.json` configuration, provide the two public project variables in the dashboard, and redeploy. The Supabase Auth redirect allowlist and `ALLOWED_ORIGINS` must include the final Vercel origin.

## GitHub Pages

Enable Pages with **GitHub Actions** as source and optionally set the same variables as repository **Actions Variables**. The workflow is in `.github/workflows/deploy-pages.yml`. Until the workflow reports a successful deploy, do not share the proposed Pages URL as a verified working app.
