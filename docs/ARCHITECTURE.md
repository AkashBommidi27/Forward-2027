# Architecture — FORWARD 2027

## Current stack
The v0.1.0 prototype is a dependency-free Progressive Web App using vanilla HTML, CSS and JavaScript. The entrypoint is `index.html`; `app.js` owns client state, view rendering, events, reminder checks, and JSON import/export. `app.css` holds the visual system. `manifest.webmanifest` and `sw.js` enable installation and offline app-shell caching on compatible HTTPS browsers.

## Data ownership and storage
Personal records stay in the browser's `localStorage` under `forward2027-data-v1`. Browser storage is origin/device-specific and can be cleared. Back up personal records through the app's JSON export; never commit actual exports to Git. A change to the stored schema must include a migration path and restore compatibility.

## Current modules
Goals and milestones; habits and streaks; planning; journaling and reviews; manual wellness and finance logs; focus timer; charts; in-page reminder checks.

## Limitations
No server, authentication, cross-device sync, background push service, medical/banking connections, or LLM inference. Calendar (.ics) export is the durable notification workaround.

## Architectural principles
1. Preserve old entries and backup compatibility.
2. Maintain offline usability.
3. Do not transfer personal data to third parties without explicit consent.
4. Keep UI accessible and mobile-friendly.
5. Build browser-level regression tests before introducing major data migrations.

## Future direction
Separate UI, domain logic, data persistence and background notification infrastructure when product complexity justifies it. Cloud sync and AI coaching should be opt-in and privacy-first.
