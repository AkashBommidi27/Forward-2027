# Security and privacy

## Security model

- **Guest data:** stored in device `localStorage`. No password or encryption at rest. Clearing site data may remove everything.
- **Cloud:** when deployed, email credentials are handled by Supabase Auth over HTTPS. Every saved snapshot belongs to exactly one authenticated `user_id`. Database RLS allows a user to select only their row, and a security-definer RPC validates identity and expected revision before any write.
- **Secrets:** the browser may contain only a public Supabase publishable key. `OPENROUTER_API_KEY` belongs in Supabase Edge Function secrets. Never commit service-role keys, user credentials, access tokens, or backups to GitHub.
- **AI:** opt-in account consent is checked by the server. Notes, journal entries, wellness and finance records are individually excluded unless explicitly opted in. The model can propose but never automatically execute actions. Proposed operations are validated on the server and again by the client. Private records that users permit sharing may be sent to the model provider.
- **Rate limits:** Edge Function calls have a database-backed 30 per user/day quota after authorization. Additional platform/network limits may be required for public-scale operation.

## Known limitations and required hardening

- Local caches and exported JSON files are **not encrypted**; log out of shared devices and safeguard backups. This isn't a zero-knowledge product.
- A single JSON snapshot per account is a deliberate MVP compromise, not an indefinitely scalable data model. Conflicts require explicit human resolution. Verify schema migration/restore before widening use.
- Third-party CDN SDK and hosting services have separate trust and logging boundaries. The frontend CDN is currently version-pinned but lacks SRI; self-host the SDK or use an audited locked bundle with CSP/SRI before broad public use.
- No independent third-party security audit, automated E2E cross-account penetration testing, native secure storage, full account deletion workflow, background push, or comprehensive compliance assessment has been completed.
- Server AI costs and billing limits must be set and monitored before enabling broad access.

## Reporting

Do **not** publish real journal entries, personal finance records, access tokens, or other private data in a public GitHub issue. Use a private report with minimal, sanitized reproduction steps. Do not submit live production credentials to coding agents or chat sessions.

- **Model privacy:** The assistant sends account data selected by the user's AI consent settings to OpenRouter and an inference provider. Review their data policies before sharing journal, financial, or wellness information. Free providers do not guarantee zero data retention.
- **Cost guard:** The server accepts only model IDs ending in `:free` or `openrouter/free`, with no paid fallbacks.
