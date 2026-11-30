# Production deployment guide

1. Use the verified production-accounts revision of ESWAR8357/skillbridge-ai, not the historical v1.0.0 static demo.
2. Import the repository into Vercel with Vite, npm ci, npm run build, output dist, Node 24. The API catch-all uses the Node runtime; never run the local test server on Vercel.
3. Import only the owner's approved private .env into Vercel environment settings. MONGODB_URI and JWT_SECRET must be sensitive, server-only values. Do not add VITE_ prefixes to secrets. PHONE_AUTH_ENABLED=false and ENABLE_LIVE_AI=false honor the current spending instruction.
4. Use the new dedicated Atlas app user: readWrite on skillbridge only, restricted to SkillBridge cluster. The owner approved 0.0.0.0/0 networking only for this new project to support dynamic serverless IPs. TLS/password authentication still applies. Do not change unrelated clusters.
5. Set APP_ORIGIN to the actual HTTPS application origin. Vercel's verified system production/preview host variables are also recognized; arbitrary request Host headers are never trusted as allowed origins.
6. In Firebase Authentication, enable Google and authorize the exact verified Vercel hostname. The Firebase project is on Spark; do not upgrade billing or enable real SMS without a budget decision. Firebase web config is public SDK metadata, not an admin private key.
7. Verify /api/health, /api/config, signup/login, reload/session restore, progress writes and another-device reads, logout/revocation, Google OAuth, provider linking/collision errors, mobile layout and save-error recovery. Do not claim a mocked provider-token test is a real Google sign-in.
8. After the new application is verified, update the old challenge entrypoint to direct visitors to the production URL. Keep original evidence and release history.

## Secret handling
For a database used by v1, stop all API instances and take a backup before upgrading. Run `node scripts/migrate-account-indexes.mjs` with the private environment configured, then start the new API only after success. The migration replaces the old non-sparse email index and initializes missing revisions; the maintenance window prevents writes while the unique index is rebuilt. It is repeatable. The new isolated SkillBridge database has no legacy accounts and does not require this migration.

.env is ignored by Git. The owner entered database credentials locally and explicitly approved transmitting the project .env to Vercel settings. Do not echo its contents, include it in logs/screenshots or publish it as a static asset. The initial env import was rejected by automatic review until exact payload/destination approval was supplied. Extension file-URL access was separately enabled by the owner; no security setting was changed silently.

## Operational limits
The initial API has per-instance rate limits; configure platform firewall and distributed limits before high traffic. Firebase phone authentication requires billed SMS and remains disabled. Password recovery/email-verification workflows are not part of the initial password backend. MongoDB free-tier capacity and Vercel Hobby limits apply; no paid upgrade is authorized.
