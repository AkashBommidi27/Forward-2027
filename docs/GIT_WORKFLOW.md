# Development workflow

## Branches
- `main`: stable baseline and releases.
- `feature/<topic>`: new work.
- `fix/<topic>`: bug fixes.
- `docs/<topic>`: documentation.

## Changes
1. Open an issue describing outcome and acceptance criteria.
2. Create a focused branch.
3. Implement and run `npm run check`.
4. Confirm modified flows in a browser; check mobile, refresh/persistence, backup/restore if relevant.
5. Update `CHANGELOG.md`, `ROADMAP.md`, and `AGENTS.md` when decisions or architecture change.
6. Open a pull request; merge after checks pass.

## Safety
Never force-push `main`. Do not commit backups or secrets. Preserve legacy data and provide migrations for schema changes. Public GitHub repositories expose all committed code and documentation.

## Releases
Use semantic versions and tags such as `v0.1.0`; tag only after verification. Avoid treating proposed features as shipped.
