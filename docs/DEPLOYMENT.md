# Deployment
## Static public demo
Run npm ci and npm run build, then host dist with SPA fallback. No secrets or backend are bundled. Sites manifest is .openai/hosting.json; native deployment state is recorded in 07-ship.md. Optional account/live-AI requests require a separately deployed API.
## Full Node release
Use Node 24+, MongoDB, HTTPS reverse proxy. npm ci; configure server environment from .env.example; npm run build; set NODE_ENV=production and APP_ORIGIN to the HTTPS origin; npm start. Production server serves dist and API from one origin. Set PORT to the platform-assigned port. MongoDB must allow only necessary network clients and use TLS/authentication. Never commit environment secrets.
## Verify
Check /api/health; register a disposable test account; save/reload progress; sign out and confirm protected endpoints return 401; test demo; review cookies and proxy rate limits. No managed database, paid deployment or paid AI usage is provisioned automatically.
