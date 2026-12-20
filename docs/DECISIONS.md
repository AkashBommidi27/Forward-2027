# Architecture decisions

This document records decisions that future development sessions should preserve unless deliberately revisited.

## ADR-001: Local-first prototype (2026-12-21)

**Status:** Accepted for v0.1.0.

**Decision:** Use a zero-dependency static web app with `localStorage`, a PWA shell and explicit JSON export/restore.

**Why:** Minimize deployment cost and complexity while validating everyday usefulness.

**Consequences:** Data is origin/browser-specific; there is no authentication, cloud backup or cross-device synchronization. Deleting site storage may lose data. Keep backups private.

**Review trigger:** Before adding accounts, remote storage, or sensitive data integrations.

## ADR-002: Compatibility-first data changes (2026-12-21)

**Status:** Accepted.

**Decision:** Preserve the existing storage key (`forward2027-data-v1`) and existing JSON backup format until a tested migration and recovery path exists.

**Why:** The app stores personal goals, journal entries and financial/wellness logs. Code changes must not silently erase them.

**Review trigger:** Any persistent schema change. Add tests and a backup migration design before changing the format.

## ADR-003: Version control and documentation (2026-12-21)

**Status:** Accepted.

**Decision:** Work in small feature branches. Require `npm run check`, a changelog update, and an explanation of potential privacy/data impacts before merging to `main`.

**Why:** Keep future AI-assisted iterations auditable and reversible.

**Review trigger:** When CI and automated browser tests are mature enough to tighten the branch protection policy.


## ADR-005 — Web-first, mobile-capable release
**Status:** Accepted for v0.2.0.

The canonical client is a responsive, installable web app; mobile app-store wrappers are deferred. Avoid two divergent feature implementations. Keep layout and keyboard/touch interactions robust from 320px to desktop widths.

## ADR-006 — Deterministic local Companion first
**Status:** Accepted for v0.2.0.

Allow read-only summaries and narrow validated in-app actions without an external LLM. Never ship model API keys in a browser. Require explicit data grants and a secure backend before adding conversational AI that can read private information.
