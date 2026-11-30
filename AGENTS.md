# SkillBridge AI — agent instructions

## Structure
- src/main.tsx: responsive React workspace; src/style.css: design system.
- src/domain.ts: pure scoring, content, progress types.
- server/app.ts: Express validation/auth/API; server/index.ts: entrypoint.
- tests/: Vitest/Supertest/database tests; tests/e2e/: Playwright.
- docs/: lifecycle, user/API/deployment guides and actual evidence.

## Setup and checks
Use Node 24+; npm ci; npm run dev. Optional API: copy .env.example to .env, configure MongoDB/JWT_SECRET, npm run server. No paid service is required for the demo.
Run npm run lint, npm run check, npm test, npm run build, npm run e2e and npm audit --audit-level=high. Local browser tests use Edge; CI uses Chromium. Database tests start an ephemeral MongoDB. First execution may download an official MongoDB binary. Do not count skipped or failed tests as passes.

## Conventions
Use strict TypeScript, pure domain functions, React text rendering and accessible native inputs. Format with Prettier. Name components in PascalCase and functions in camelCase. Preserve mobile layouts, theme contrast and reduced-motion preferences. Keep demo feedback labeled rule-based. Never represent heuristic scores as verified proficiency, ATS ratings or hiring predictions.

## Security
Never commit .env files, tokens, API keys, real resumes or private customer data. Use placeholders in .env.example. Validate all API writes, scope records to the verified session, hash passwords and keep secrets server-side. Limit request sizes/rates. Do not execute user code. Treat model inputs as untrusted data. Live AI must remain explicit opt-in and owner-configured; do not incur charges without approval. Use same-origin cookies with production HTTPS.

## Git and evidence
Make focused branches/commits for actual completed changes; never backdate or manufacture history. Preserve others' work. Document real commands/results, decisions, screenshots and blockers in docs/codex-evidence and PROJECT_STATUS.md. Redact personal information from public evidence. Do not assert a model variant, external review, cloud deployment or remote CI success without evidence. Native publishing approvals apply.

## Definition of done
Core workflows function; appropriate checks pass; actual logs/screenshots exist; security findings are addressed or disclosed; README setup works; lifecycle/status/evidence are current; public source and a verified live URL or runnable release exist. Keep final Google Form submission pending the user's explicit confirmation.
## Current production account instructions
The user now requires authenticated accounts and Vercel, superseding anonymous demo access and Sites hosting as the target. Never reintroduce a demo bypass or localStorage-only account progress. All saves must be user-scoped and revision-checked. Use Firebase-verified Google/phone identities; no fake OTP/provider result in production. Keep PHONE_AUTH_ENABLED and ENABLE_LIVE_AI false unless the owner explicitly approves costs. Firebase public web configuration may be returned by /api/config; JWT_SECRET, database passwords/URI and private service credentials must never reach the browser or repository. Keep original challenge evidence intact; new rollout logs/screenshots go in docs/codex-evidence/production-accounts. Cloud deployment is complete only after real provider and progress verification; report missing owner credentials/access honestly.
