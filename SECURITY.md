# Security and privacy

FORWARD 2027 is a local-first personal tracking application. The current prototype has no backend, user account, or server-side data storage.

## Reporting a security concern

Do **not** publish tokens, personal journal entries, health/finance records, or full JSON backups in a public issue. If the repository supports GitHub private vulnerability reporting, use **Security → Report a vulnerability**. Otherwise contact the repository maintainer through a private channel before sharing sensitive details.

## Data safety for contributors

- Use synthetic sample data in tests and screenshots.
- Never commit exported user backups, `.env` files, access tokens, or passwords.
- Preserve storage compatibility and confirm JSON restore before data-model changes.
- Review any proposed third-party scripts, analytics, or cloud services for data transfer and consent.
- Never claim background notifications, cloud backups, or encryption are present until implemented and tested.

## Supported versions

The app is a **prototype**. There is currently no formal security support guarantee or published security update schedule.


## v0.2.0 security notes

This is a static, client-only PWA. It has no login credentials, auth cookies, account backend, AI API credentials, or server-side secrets. It adds a browser Content Security Policy, escapes note content, and gates mutations behind specific validated actions. Those controls are not substitutes for a backend threat model.

The optional privacy curtain blurs sensitive parts of the interface; it **does not encrypt storage**, and it does not stop device owners, browser extensions, local malware or someone with developer-tools access from reading local records. Do not store passwords, tokens, government identifiers, medical records, or banking credentials.

An eventual connected AI agent must use server-side model credentials, scoped per-user permissions, audited tool calls, confirmation for destructive/high-impact actions, and explicit opt-in before journal/finance data are transmitted to an external model.
