# Contributing to FORWARD 2027

Thanks for helping make FORWARD more reliable, useful, and respectful of personal data.

## Before starting

1. Read [README.md](README.md), [ROADMAP.md](ROADMAP.md), and [AGENTS.md](AGENTS.md).
2. Open a GitHub issue for a meaningful change, or reference an existing issue.
3. Keep each change small and focused; prefer one user-facing behavior per pull request.
4. **Do not add real user journals, health logs, financial entries, exported backups, credentials, or `.env` files to the repository.**

## Development setup

```bash
python -m http.server 8000
```

Open http://localhost:8000. No package installation is required.

## Before opening a pull request

- Run `npm run check` (Node.js 22+).
- Open the app in a browser and test the changed workflow manually.
- Verify a task/habit/journal entry remains after refreshing the page.
- Test a narrow/mobile viewport when UI is changed.
- Check that old saved data still loads before changing the storage format.
- Verify that exporting a backup still works; try restoring a test backup.
- Update `README.md`, `ROADMAP.md`, and `CHANGELOG.md` where appropriate.
- Include screenshots for visible design changes and clear reproduction steps for bug fixes.

## Preferred PR format

**What changed:** Brief description.

**Why:** Problem addressed and user benefit.

**How tested:** Steps performed and results.

**Data/privacy impact:** Any new storage, permissions, or external service calls.

**Screenshots:** Before and after (if UI changed).

## Coding conventions

The current app is vanilla JavaScript, HTML and CSS with no build tool. Keep that simplicity unless a migration to a framework is intentionally approved. Separate pure data logic from DOM rendering when practical; validate user input and escape untrusted text before rendering. Avoid introducing tracking or dependencies without a documented reason.

## Reporting security or privacy defects

Do not post real private data in public issues. Reproduce with synthetic records, and avoid publishing exploitable personal data disclosures.
