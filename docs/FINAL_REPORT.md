# Final delivery report — SkillBridge AI

SkillBridge AI bridges the gap between education and employment through connected interview practice, resume feedback, skill assessments, learning milestones and readiness reporting.

| Deliverable | Verified result |
|---|---|
| Workspace | D:\GFGProject |
| Public repository | https://github.com/ESWAR8357/skillbridge-ai |
| Public demo | https://skillbridge-ai-career.lightsheep5.chatgpt.site |
| Runnable release | https://github.com/ESWAR8357/skillbridge-ai/releases/tag/v1.0.0 |
| Evidence pack | docs/codex-evidence/README.md; public /tree/main/docs/codex-evidence |
| Coding instructions | AGENTS.md |
| Lifecycle | Understand, Plan, Build, Test, Review, Document, Ship and Automate documented |
| Tests | 14 Vitest unit/API/real-MongoDB tests; 7 Playwright workflow/accessibility/PDF tests passed |
| Build | TypeScript lint/check and Vite production build passed |
| Security | bcrypt/validation/cookie/origin/rate-limit protections; zero audit vulnerabilities reported; no secret-pattern matches across 10 scanned commits |
| External review | GitHub Codex review completed on feb19855af with no major issues; PR #4 merged |
| Quality automation | https://github.com/ESWAR8357/skillbridge-ai/actions/runs/46228405755 and merged-revision runs succeeded |
| Release automation | Tag-triggered source archive workflow succeeded; workflow details in final automation evidence |
| Screenshots | docs/codex-evidence/screenshots/dashboard.png, dark.png, mobile.png |
| Models | System-described GPT-6-based Codex agent; exact served variant not independently exposed; no app live-AI calls made |
| Capabilities | Terminal/files/Git, browser research and UI checks, Vitest/Supertest/real MongoDB, Playwright/axe, GitHub PR/review/Actions, Sites publication |
| Submission | Google Form filled and draft saved; not submitted; answers in docs/submission-answers.md |

## Demo instructions
Open the public URL and choose Explore demo. Pick a role in Skill gaps, save your skills, complete a roadmap milestone, evaluate an interview answer, analyze pasted resume text or a selectable-text PDF, and answer a practice question. Open Readiness report and export JSON. No credits/account required. Demo progress lives in the browser.

For the full runnable backend, follow README: npm ci; configure MongoDB and JWT_SECRET from .env.example; npm run server plus npm run dev, or build and use NODE_ENV=production behind HTTPS. Real account storage was tested against ephemeral MongoDB, but a managed production backend is not included in static hosting.

## Scope and remaining limitations
Scores are transparent rule-based coaching estimates, not official ATS scores or verified proficiency. Live OpenAI integration is opt-in, server-only, disabled and untested without owner credentials/cost approval. Production account recovery/email verification and hosted MongoDB are future work. Six-question practice bank, general resource fallbacks and busy-label loading states are documented limits. Automated accessibility testing covers the dashboard and visual evidence covers desktop/mobile; this is not certification or a penetration test.

Workshop date 22 November 2026 and submission identity were confirmed privately. Build began 29 November 2026 within one month. Final user approval is required before submitting the official form.
