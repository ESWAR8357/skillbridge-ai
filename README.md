# SkillBridge AI
**Bridge the gap between education and employment.**

A career preparation workspace for students, graduates and career switchers. One connected workflow brings together mock interviews, resume feedback, role skill gaps, learning milestones, technical practice and an exportable readiness report.

[Live demo](https://skillbridge-ai-career.lightsheep5.chatgpt.site) · [Public repository](https://github.com/ESWAR8357/skillbridge-ai) · [Evidence pack](docs/codex-evidence/README.md)

## Run locally
Node.js 24+ and npm are required.
```
npm ci
npm run dev
```
Open http://127.0.0.1:5173 and choose **Explore demo**. No signup, database, or API credits required. Progress is local to your browser. PDF extraction happens locally. Rule-based results are explicitly labeled and do not imply live AI usage.

For optional accounts: copy `.env.example` to `.env`, set a random JWT_SECRET of at least 32 characters and a MongoDB URI, then run `npm run server` in another terminal. Vite proxies `/api` to port 3001. For production set NODE_ENV=production, APP_ORIGIN to your HTTPS origin, build, then `npm start`. Put the server behind an HTTPS reverse proxy; configure PORT as required. Live AI is disabled by default and requires ENABLE_LIVE_AI=true, an API key, explicit per-answer opt-in and authentication. API costs require owner approval.

## Features
- Six target roles and technical/HR mock questions with rubric feedback, sample answer structure and history.
- PDF/text resume analysis, optional job description, keyword gaps and content suggestions.
- Skill coverage assessment connected to beginner/intermediate/advanced project milestones.
- Six curated practice questions across five topics, with filters and explanations.
- Dashboard charts, local persistence, profile settings, light/dark themes and responsive navigation.
- Readiness report with transparent equal-weight scoring and JSON export.
- Optional Express/MongoDB accounts, bcrypt passwords and JWT httpOnly cookie sessions.

## Architecture
```mermaid
flowchart LR
  Browser[React + Vite] --> Local[Browser demo storage]
  Browser --> API[Express /api]
  API --> DB[(MongoDB)]
  API -->|explicit opt-in| AI[OpenAI Responses API]
```

## Verification
```
npm run lint
npm run check
npm test
npm run build
npm run e2e
npm audit --audit-level=high
```
Local E2E uses installed Edge; CI installs Chromium. See [test report](docs/test-report.md) for actual results.

## Structure
`src/`: UI and pure assessment logic. `server/`: optional authenticated API. `tests/`: unit, integration and browser tests. `docs/`: lifecycle, architecture, security and evidence. `.github/`: quality gates and contribution templates.

## Codex workflow
Understand → Plan → Build → Test → Review → Document → Ship → Automate. See [AGENTS.md](AGENTS.md), [status](PROJECT_STATUS.md) and [evidence](docs/codex-evidence/README.md). Commits record actual completed work, without backdating. An external Codex review completed on PR #4 with no major issues for the reviewed code; see docs/05-review.md.

## Limitations and future work
Coaching scores are simple heuristics, not verified proficiency, official ATS scores, or hiring predictions. Resume matching uses text signals and cannot review visual PDF formatting or scanned images. Practice bank is intentionally small. Account persistence passed real local MongoDB tests; hosted accounts and live AI require separately configured services. Authentication has no email verification, password recovery or session revocation; do not use as a production identity provider without those additions. A public static demo supports browser-local workflows only. Roadmap resources sometimes link to a general learning index. Loading states currently use busy labels rather than animated skeleton placeholders. Larger question banks, qualitative live-AI structured scoring and account recovery are future work.

## Screenshots
![Actual desktop dashboard](docs/codex-evidence/screenshots/dashboard.png)
Additional real dark-theme and mobile captures are in `docs/codex-evidence/screenshots/`.

MIT License. See [user guide](docs/USER_GUIDE.md), [deployment](docs/DEPLOYMENT.md), and [API](docs/API.md).


