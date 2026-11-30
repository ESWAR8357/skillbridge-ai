# API reference
Run npm run server with MongoDB and JWT_SECRET configured; Vite proxies /api. Production uses the Vercel API adapter. Responses containing account data are private and not cached.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/health | Service health |
| GET | /api/config | Public Firebase configuration and enabled capabilities |
| POST | /api/auth/register | Create a password account; returns 201 and session |
| POST | /api/auth/login | Authenticate a password account |
| POST | /api/auth/firebase | Exchange a fresh verified Firebase ID token |
| POST | /api/auth/link | Link a verified provider to a recent authenticated session |
| GET | /api/session | Restore authenticated account and progress |
| GET | /api/progress | Read current account progress and revision |
| PUT | /api/progress | Save {userId, progress, revision}; rejects stale revisions with 409 |
| POST | /api/logout | Revoke the database session and clear its cookie |
| POST | /api/interview | Evaluate a bounded answer; live AI requires owner configuration and explicit opt-in |

Authentication uses an httpOnly, same-origin cookie with secure HTTPS in production. Writes require an allowed origin. Unauthorized requests return 401; invalid writes return 400; account or revision conflicts return 409. Provider linking never silently merges accounts by email. Phone authentication remains disabled under the owner's no-paid-usage instruction.

Account progress stores scores and milestones, not resume text. Resume extraction stays in the browser. Database credentials, JWT secrets and private provider credentials must never be returned by /api/config.
