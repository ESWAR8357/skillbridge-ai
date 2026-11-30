# SkillBridge AI
**Bridge the gap between education and employment.**

A career preparation platform with authenticated accounts, server-saved progress, role skill assessments, resume feedback, mock interviews, learning milestones and technical practice. The current application requires sign-in; there is no anonymous demo workspace or localStorage-only account progress.

## Account features
- Email/password signup and login with bcrypt hashing and byte-length validation.
- Google sign-in through Firebase, verified on the server before a session is issued.
- Phone OTP sign-in and account linking with reCAPTCHA, consent and resend controls. **Real SMS is disabled under the owner's no-paid-usage instruction.** Firebase requires a billing-enabled plan for real verification SMS. No simulated OTPs are accepted.
- Revocable MongoDB-backed sessions in secure httpOnly cookies, restored on page reload.
- Account-scoped progress with revision checks, serialized saves, visible save errors/retry and cross-device conflict handling.
- Explicit identity linking preserves existing progress; matching email addresses never cause silent account merges. Linking requires recent sign-in.

## Run locally
Node 24+ and MongoDB are required.
```
npm ci
```
Copy `.env.example` to `.env`; set a real MONGODB_URI and a random JWT_SECRET of at least 32 characters. Never commit the private file.
```
npm run server
npm run dev
```
Open http://127.0.0.1:5173, choose Get started, and create an account. Account and progress operations need a working database; missing configuration produces an explicit error rather than a demo fallback.

For Google, set FIREBASE_PROJECT_ID, FIREBASE_WEB_API_KEY, FIREBASE_AUTH_DOMAIN and FIREBASE_WEB_APP_ID, enable Google in Firebase Authentication, and authorize the actual application domain. These public Firebase web settings are selectively returned by /api/config. The JWT secret and database credentials remain server-only. No Firebase service-account private key is needed for public-certificate ID-token verification.

Keep PHONE_AUTH_ENABLED=false and ENABLE_LIVE_AI=false unless the owner explicitly approves costs and configures those services. Live AI sends answers only after per-answer opt-in. Rubric-based coaching and resume keyword matching remain transparently labeled; they are real deterministic tools, not claims of live model output.

## Deploy to Vercel
Vite serves the frontend; `api/[...path].ts` serves Express endpoints. `vercel.json` defines the static build and serverless API. Import this GitHub repository into the owner's Vercel Hobby team, securely configure server environment variables, deploy, then authorize the verified production hostname in Firebase. See [production deployment guide](docs/production-deployment.md) and [rollout status](docs/production-accounts.md) for actual progress and remaining setup. No verified Vercel URL is claimed before deployment succeeds.

## Verify
```
npm run lint
npm run check
npm test
npm run build
npm run e2e
npm audit --audit-level=high
```
Vitest covers domain logic, real ephemeral MongoDB accounts, revocation, linking and isolation. Playwright starts an isolated local API/database and Vite server; it uses actual signup/session/progress flows, not a production auth bypass. Provider-token fixtures are used only in server tests. Real SMS is never sent by tests. Local browser tests use Edge; CI uses Chromium.

## Architecture
```mermaid
flowchart LR
  Browser[React workspace] -->|same-origin cookie| API[Express / Vercel Function]
  Browser -->|Google / optional phone| Identity[Firebase Authentication]
  Identity -->|ID token| API
  API -->|verify signature and claims| Certs[Google public certificates]
  API --> DB[(MongoDB accounts, sessions, progress)]
  API -->|optional explicit opt-in| AI[OpenAI]
```

Resume PDF extraction stays in the browser; resume text is not stored in the progress database. Theme preferences may use localStorage; account progress does not. Readiness scores are coaching heuristics, not official ATS ratings or hiring predictions. Paid live AI, email verification/recovery for password accounts, distributed rate limiting and a larger question bank remain deployment/product limitations.

## Project and evidence
`src/`: UI/auth clients/domain. `server/`: Express/auth/database. `api/`: Vercel adapter. `tests/`: unit, API/database and browser tests. `docs/`: guides, lifecycle and actual evidence.

See [AGENTS.md](AGENTS.md), [PROJECT_STATUS.md](PROJECT_STATUS.md) and [production account evidence](docs/codex-evidence/production-accounts/README.md).

The original challenge release v1.0.0 and its Sites demo are historical submission artifacts. The current branch replaces that demo with real accounts and targets Vercel. Migration of the old URL happens only after the replacement works. [Public repository](https://github.com/ESWAR8357/skillbridge-ai) · [original release](https://github.com/ESWAR8357/skillbridge-ai/releases/tag/v1.0.0).

MIT License. See LICENSE, SECURITY.md, and CONTRIBUTING.md.
