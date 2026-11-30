# Production accounts — active work, 2026-11-29

The user requested Google and phone authentication, persistent account progress, removal of anonymous demo access, and Vercel deployment. The user explicitly chose signed-in accounts, disabled paid usage, and approved 0.0.0.0/0 networking only for the new isolated SkillBridge Atlas project.

Implemented:
- Public landing → real signup/sign-in → authenticated workspace. No anonymous workspace path.
- Email/password signup/login, Google provider exchange, phone OTP UI with reCAPTCHA/consent/resend cooldown and billing-disabled guard.
- Firebase ID-token verification on server; provider allowlist, verified Google email, fresh provider auth and fresh app session for linking; no silent merge by matching email.
- MongoDB-backed, expiring/revocable sessions in httpOnly secure production cookies.
- Private progress persisted in MongoDB; optimistic revision checks and account ID checks; serialized saves, visible errors/retry and unsaved-change warnings. No progress localStorage fallback.
- Vercel API catch-all and static React build; cached MongoDB connection for serverless functions.

Actual verification: 18 unit/API/database tests passed and 10 real authenticated Playwright tests passed before the final fresh-session hardening. TypeScript/build passed. Firebase SDK transitive gRPC advisories resolved with compatible override; audit reports zero vulnerabilities. Final rerun results are captured separately.

Cloud state:
- Firebase project skillbridge-ai-7ab2c created on Spark ($0/month), web app registered, Google provider enabled. No billing upgrade or paid AI/SMS calls.
- Atlas project 6b0bbc32bddb1091303f94f5 and free SkillBridge cluster created in Mumbai. User-approved broad IP access configured only there. Dedicated database-user form prepared with readWrite on skillbridge, restricted to SkillBridge cluster; password entry is a user handoff.
- Atlas MCP is organization-disabled; do not retry/re-authenticate to circumvent that. Browser used for authorized isolated setup.
- Vercel team team_GeqqsC4OQQ7Cvh2iXYqTROKz selected. Connector project creation returned 403. CLI was not installed. Signed-in repository import is available. An empty-project action was rejected by automatic approval review because it was unlinked/unnecessary; use only the GitHub import path, not an indirect empty-project workaround.

Pending: owner database credentials, Vercel secret configuration, repository import/build, actual Google sign-in and cross-device cloud progress smoke test, production URL, and redirecting the old challenge URL after the replacement is verified.

SMS cannot be delivered while paid usage is prohibited: Firebase requires Blaze for real verification SMS. No fake OTPs or simulated provider success are used. Phone authentication is implemented but disabled, not claimed live.

## Verification update — 2026-11-30
TypeScript check passed. All 11 authenticated Edge browser tests passed (two workers), including cross-device revision conflict protection. The initial sandbox run failed at browser launch and is not counted as a pass; the approved run outside the sandbox passed. npm audit --audit-level=high reported zero vulnerabilities. Previously recorded final unit/API/database run: 19 passed; build passed.

Owner database credentials are configured in the ignored local environment; actual Atlas ping succeeded. The owner manually imported the approved environment into Vercel. Remaining release work: publish verified source, Vercel import/build, authorize its exact Firebase hostname, and verify real Google sign-in and cloud progress. Phone SMS and live AI remain disabled.
