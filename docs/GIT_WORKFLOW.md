# Version-control workflow for FORWARD 2027

This is the durable workflow for every development session and every AI coding assistant.

## Branch policy

- `main` — the latest reviewed, deployable application.
- `feature/<short-name>` — one improvement, e.g. `feature/goal-editor`.
- `fix/<short-name>` — a small repair, e.g. `fix/backup-restore`.
- Release tags use `vMAJOR.MINOR.PATCH` (`v0.1.0` etc.).

Do **not** force-push to `main` or overwrite existing history.

## One change at a time

1. Pull the latest `main`: `git checkout main && git pull --ff-only`.
2. Create a branch: `git switch -c feature/<short-name>`.
3. Read `AGENTS.md`, inspect the relevant source, and identify data/privacy impact.
4. Make a small, reviewable implementation.
5. Run `npm run check` and manually exercise the changed feature in a browser.
6. Update `CHANGELOG.md` under `[Unreleased]` and update documentation if behavior changes.
7. Commit with a descriptive message: `git add . && git commit -m "feat: describe change"`.
8. Push: `git push -u origin feature/<short-name>` and open a pull request.
9. Merge after review and clean up the branch.

Commit prefixes: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`.

## Protect personal data

Never commit journal entries, real health/financial records, local backup exports, passwords, tokens, personal `.env` files, or private screenshots. Use synthetic data for debugging. Before schema changes, export a backup and verify restore. Never remove `forward2027-data-v1` compatibility without a tested migration.

## Baseline validation

```bash
npm run check
python -m http.server 8000
```

Open http://localhost:8000; verify dashboard, add a task, refresh, check persistence, export and restore a synthetic backup, and check responsive layout. The Node checks are **not** a replacement for browser tests.

## Release checklist

- CI passes and the app loads without console errors.
- Changed flows are tested on desktop and mobile dimensions.
- Stored user data still loads; backups still work.
- `CHANGELOG.md` records what shipped, and `ROADMAP.md` separates planned features.
- PWA cache is reviewed/bumped if assets changed; offline load checked on HTTPS or localhost.
- Tag release: `git tag -a v0.1.0 -m "FORWARD 2027 v0.1.0"` (only once, after confirming that version is appropriate).

## Future AI assistant handoff

> Read AGENTS.md, README.md, ROADMAP.md, CHANGELOG.md and docs/GIT_WORKFLOW.md. Check the current branch and git status, implement one scoped change, do not risk existing personal data, run tests, update docs, and report changed files and limitations. Never claim a push or deployment succeeded without verifying the remote.
