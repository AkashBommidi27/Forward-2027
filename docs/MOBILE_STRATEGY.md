# Web-first and mobile strategy

## Phase 1 — Responsive web application (current)
The canonical product is a static PWA. Keep layouts usable on 320px phones through 1920px+ desktop screens, with touch targets, readable contrast, keyboard access, optional reduced motion and safe-area insets. Test portrait and landscape, text zoom, dark/light mode and mobile overlay behavior.

## Phase 2 — Installable mobile app (current on supported browsers)
The HTTPS-hosted PWA can be added to the home screen on iOS/Android browsers that support installation. This is an installed website, not an App Store/Play Store native release. In-app reminders are limited when the page is closed; `.ics` export allows users to configure calendar alerts externally.

## Phase 3 — Native wrappers (future)
If required, use Capacitor or a native shell sharing the tested web UI and domain logic, plus native notification and secure keychain APIs. Account sync, background scheduling and push notifications need backend services, permission prompts and platform-specific testing. Do not ship wrappers before privacy, migrations, data synchronization and mobile QA are mature.

## Android notification acceptance

On the production URL in Android Chrome, install from the menu and enable system notifications from Reminders. Test a regular notification, chime and ring while open. Verify Stop ring, permission-denied copy, and calendar file import. Sound volume, vibration, Do Not Disturb and device notification channel settings remain OS-controlled. Close/lock the app: existing reminders are explicitly not guaranteed. To provide app-closed web push, build a server-side scheduler with authenticated per-device subscriptions, VAPID secrets on server, revocation, retry and deduplication. A push notification is not an exact clock alarm. Native Android scheduling and alarm permissions require a separate wrapper/release and device validation. Test installed app update on the same URL; do not reinstall or clear site data.
