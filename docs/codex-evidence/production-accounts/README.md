# Production-account evidence

2026-11-29, actual Codex desktop work following the user's request to replace the demo with Google/phone authentication, persistent progress and Vercel hosting.

Actual user decisions: use signed-in accounts; keep paid usage disabled; permit 0.0.0.0/0 network access only on the newly created isolated SkillBridge Atlas project; personally create the app database password and insert it into the ignored .env; explicitly approve importing that exact .env payload to Vercel environment settings; enable extension file-URL access for that approved upload.

Implemented files: src/AuthPanel.tsx, src/identity.ts, src/api.ts, src/useAccount.ts, updated workspace; server models/database/identity/validation/auth; Vercel API adapter/config; real-account browser fixtures and API tests. No anonymous app bypass or fake OTP/provider success in production.

Verification: 19 unit/API/database tests passed after fresh-session linking hardening; 10 authenticated browser tests passed before the last small guard improvements. Actual logs in logs/. Build and TypeScript passed. Real owner Atlas connection ping succeeded without printing credentials. Provider-token verification fixtures in tests are mocked; real Google sign-in is a separate deployment check. No SMS or paid AI request was made.

Cloud observations: Firebase Spark project and web app created; Google enabled. Dedicated Atlas free cluster and app-scoped user verified; approved network setting applied only to that project. Native Atlas access is disabled organization-wide; no retry or policy bypass attempted. Vercel project-creation connector returned 403; signed-in repository import is available. Automatic review rejected an unlinked empty-project action, which was abandoned, and initially rejected .env upload until the owner explicitly approved its exact payload/destination. File upload permission required owner action.

Exact deployment URL, final CI/review and live workflow results are recorded only after observation. See ../../production-accounts.md and PROJECT_STATUS.md for pending work. Do not expose the database URI, password, JWT secret, private edit-form links or personal customer data in this pack.

## Verification update — 2026-11-30
TypeScript check passed. All 11 authenticated Edge browser tests passed (two workers), including cross-device revision conflict protection. The initial sandbox run failed at browser launch and is not counted as a pass; the approved run outside the sandbox passed. npm audit --audit-level=high reported zero vulnerabilities. Previously recorded final unit/API/database run: 19 passed; build passed.

Owner database credentials are configured in the ignored local environment; actual Atlas ping succeeded. The owner manually imported the approved environment into Vercel. Remaining release work: publish verified source, Vercel import/build, authorize its exact Firebase hostname, and verify real Google sign-in and cloud progress. Phone SMS and live AI remain disabled.

Review fixes — 2026-11-30: PR 5 review identified legacy email-index/revision migration and account-transition private-state retention. Added explicit offline index migration, atomic missing-revision handling, and keyed workspace remount on account changes. Actual rerun: 20 unit/API/database tests passed; 12 Edge browser tests passed, including expiry/account-switch privacy; TypeScript and production build passed. Legacy migration is documented, not executed against unrelated databases.

## Production rollout observation — 2026-11-30
PR 5 merged as 625735e after successful CI and Codex review of 2c7c154 with no major issues. PR 6 fixed explicit Node ESM imports; PR 7 pinned Node 24; PR 8 scoped jose 5 compatibility to jwks-rsa after actual ERR_REQUIRE_ESM runtime logs. Both final CI runs passed for each merged fix. Current release merge: e34d74c7ed7b2933ad586d4b9a5ac5b60611766c.

Production URL: https://skillbridge-ai-ten-liart.vercel.app/ . Actual /api/health now returns HTTP 200 with configured=false and database=false. Runtime startup is fixed, but production account rollout is NOT complete. The active Vercel project settings explicitly show No Environment Variables Added, despite the earlier import-form handoff. Owner must save the approved environment to this actual project; secure add form is open. No secrets logged. Exact production hostname was added to Firebase authorized domains with explicit owner approval. Real Google sign-in and cloud progress remain unverified. SMS/live AI remain disabled.

## Live verification — 2026-11-30
Owner saved production/preview environment configuration; variable names verified without revealing values. Production redeployment was observed, and health returned HTTP 200 configured=true. Live smoke found nested auth routes returned Vercel 404; PR 9 added explicit /api/:path* rewrite to api/index.ts, passed both CI runs and merged as d8620a13bb5ad96d03f5ddd36f7b6476ec1d8d48.

Actual production smoke passed: synthetic signup, revision-checked MongoDB save, logout, fresh password login restoring saved React progress, and old session replay rejected with 401. Real Google OAuth completed and opened the owner's authenticated workspace. A temporary HTML roadmap milestone was saved, survived full page reload/session restoration, then was reopened and the original zero-milestone state saved. No real SMS or paid AI request was made. The live account application is verified at https://skillbridge-ai-ten-liart.vercel.app/ . Old Sites entrypoint migration is being attempted separately; original challenge evidence remains intact.
