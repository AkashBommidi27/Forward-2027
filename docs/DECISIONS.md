# Decision log

## ADR-001 — Offline-first prototype
**Status:** Accepted for v0.1.0.

Use HTML/CSS/vanilla JavaScript and browser localStorage to ship an initial personal-growth companion with zero infrastructure costs and no accounts. This makes the product easy to host and test locally but does not provide resilient cloud backups or cross-device sync.

## ADR-002 — Keep 2027 data private
**Status:** Accepted.

Never commit actual journals, health logs, financial records, or user backups. Provide explicit JSON export/restore.

## ADR-003 — No fake persistent notifications
**Status:** Accepted.

In-page reminder checks are not background push notifications. Offer calendar (.ics) export for alarms outside an active browser session.

## ADR-004 — Git as source of truth
**Status:** Accepted.

Use GitHub issues, branches, pull requests, a changelog and tested releases. Keep `main` stable and preserve the deployed app's data contracts.
