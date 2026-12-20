# Architecture notes

## Current architecture

FORWARD is a static, client-side application. It does not use a backend, database server, authentication provider or model API.

```text
Browser
  ├── index.html     app shell and navigation mount points
  ├── app.css        responsive design and component styles
  ├── app.js         data, state, templates, event handlers, timers
  ├── localStorage   versioned user records on this origin/device
  └── service worker cache (HTTPS/localhost)
       └── static assets for offline repeat visits
```

## Files

- `app.js` — application state, initial sample plan (not fake progress), record operations, screens, and keyboard/click/form handlers.
- `app.css` — themes, layout, widgets, responsive styling.
- `index.html` — app shell.
- `manifest.webmanifest` — install metadata.
- `sw.js` — cache-first static asset handling.

## Data model

Data is serialized to browser `localStorage` at `forward2027-data-v1` with a top-level `version` number. Key collections include:

- `profile`, `goals`, `milestones`, `habits`, `checkins`, `tasks`
- `journal`, `reviews`, `transactions`, `reminders`, `focusSessions`

The app currently uses **schema version 1**. There is no remote migration pipeline, cross-device sync, conflict resolution, or automatic backup. Users should export backups before upgrades that affect data shape.

## Reminders

`app.js` polls for due reminders while the page is running and optionally emits browser notifications with permission. Background reliability is not guaranteed. The `.ics` export lets users transfer reminders into a third-party calendar, which handles its own alert delivery.

## Security and privacy considerations

- No network calls are required for the app itself.
- Data stays on this device and origin until exported by the user; exported JSON/CSV files are unencrypted and may contain private information.
- Test with synthetic records only.
- Escape user-controlled strings before displaying them as HTML.
- Do not confuse browser-local storage with a durable encrypted database.
- Static hosting may still involve the host's access logs.

## Next architectural decision

If multi-device continuity becomes a top priority, first evaluate privacy, threat model, authentication, authorization, migration, data deletion, encryption and cost before selecting a backend. Keep local export/restore available as an escape hatch.


## v0.2.0 modules
- `enhancements.css`: fluid viewport handling, notes, chat panel, accent palettes and privacy curtains.
- `companion.js`: searchable notes workspace and deterministic command assistant.
- `window.ForwardAPI` in `app.js`: snapshot, navigation and whitelisted validated mutations.
- `notes[]` is an additive field in the existing v1 local-storage schema; previous JSON backups still restore.
- A page-local CSP denies external network connections and third-party script sources.

Future authentication, LLM access and native wrapper plans are documented in `AI_AGENT_DESIGN.md` and `MOBILE_STRATEGY.md`.
