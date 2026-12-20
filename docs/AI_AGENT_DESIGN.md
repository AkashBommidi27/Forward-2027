# FORWARD Agent — architecture and security plan

## Current release (0.2.0)
The app includes a rule-based local Companion which reads the same on-device state as the UI. It supports precise commands and delegates mutations to `window.ForwardAPI.transact(action,payload)`, a narrow whitelist of validated actions. This is **not an LLM**. Nothing is sent to an external model or server. There is no arbitrary code execution path from prompt text.

Current supported actions: create/edit/pin/delete notes; create/complete tasks; check habits; increment manual goals; write journal entries; create daily reminders; log transactions; log sleep; update local accent/privacy preferences; navigate pages. Destructive note deletion uses a separate confirmation dialog in the notes UI; the chat command parser does not expose deletion.

## Future LLM phase (not implemented)
1. Optional authenticated account and secure per-user database. Never expose provider keys in frontend code.
2. A server-side agent with schema-validated tools for `search_state`, `list_goals`, `create_task`, `update_goal`, `write_note`, `create_reminder`, etc. Use explicit permission scopes, consent gates for private data and mandatory confirmation for deleting records, finance changes and external integrations.
3. Context retrieval from structured records, not indiscriminate injection of entire journals into prompts. Allow per-category AI access toggles and show the exact records being shared with the model.
4. Tool execution receipts, undo where practical, immutable audit log and rate/usage limits.
5. Threat modeling: prompt injection in notes, cross-account access, exfiltration, indirect tool calls, stale data, model hallucinations, retries and webhook replay.
6. Deploy behind HTTPS with managed authentication, row-level permissions and encryption at rest, plus explicit privacy and data-retention controls.
7. Human review before enabling any higher-impact action or external service connection.

## Explicit non-goals for current static release
No pretending to support multi-device accounts, background AI, secret storage, encrypted localStorage, 24/7 reminders or autonomous activity while the tab is closed.
