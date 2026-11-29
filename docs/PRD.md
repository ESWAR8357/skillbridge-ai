# Product requirements — final elaboration, 2026-11-29

## Problem and outcome
Students and early-career job seekers face fragmented preparation: they do not know which skills to prioritize, struggle to structure interview answers, and cannot connect resume feedback to practice. SkillBridge AI supplies a single assessment-to-action loop. This is a coaching product, not an employer screening system.

## Audience and scope
Primary: graduating students and fresh graduates. Secondary: self-taught developers and career switchers. Judges must be able to exercise the full local demo without accounts, API credits or external databases. Optional full-stack accounts and live interview feedback have separate deployment requirements.

## User stories and acceptance
| Area | User story | Acceptance criteria |
|---|---|---|
| Entry | As a judge, I want immediate access. | Explore demo opens the workspace; no authentication or API key required; rule-based label stays visible. |
| Profile | As a learner, I want my name and target role to guide preparation. | Name persists locally; role selector supports six roles and updates gaps/roadmaps; themes and mobile menu work. |
| Accounts | As a returning user, I want secure saved progress. | Registration hashes passwords, login sets httpOnly cookie, protected writes are scoped to user, logout clears cookie; local MongoDB tests prove isolation. |
| Dashboard | As a learner, I want an honest baseline. | Readiness starts at zero; four components, activity, streak and milestones derive from actual progress; no invented achievements. |
| Interviews | As a candidate, I want focused practice. | Choose role/level/technical or HR; answer relevant questions; read rubric strengths/improvements/sample structure; save score/history; final report links all results. |
| AI | As a user, I want to know when an external model is used. | Default is deterministic demo; live calls require explicit opt-in, authentication and server configuration; returned provider label is accurate; no paid calls during development. |
| Resume | As a job seeker, I want actionable resume feedback. | Paste text or extract PDF locally; compare optional job description; see matched/missing keywords and content suggestions; explain estimated score and text-only formatting limits. |
| Skills | As a learner, I want to identify my gaps. | Role requirements compare with selected demonstrable skills; missing skills and coverage update; save snapshots. |
| Roadmap | As a learner, I want a practical next step. | Beginner/intermediate/advanced milestones include small projects and resources; completion persists and adds skills; percentage updates. |
| Practice | As a learner, I want quick technical feedback. | Filter five topics and three difficulties; choose an answer, see explanation/correctness; save actual result; no arbitrary code runs. |
| Report | As a learner, I want a portable snapshot. | Four equal component weights, unassessed zero, actual history and priorities; downloadable JSON; methodology and limitations visible. |
| Privacy | As a resume owner, I want control of my content. | PDF/resume stays browser-local in demo; progress stores only scores/detail, not resume or answer content; no resume logging. |

## Non-functional requirements
- Responsive desktop/mobile with tablet CSS breakpoints; actual desktop/mobile visual evidence captured.
- Native accessible forms, visible keyboard focus, reduced motion, automated dashboard WCAG A/AA scan.
- Bounded request sizes, Zod validation, same-origin API, rate limits, bcrypt UTF-8 limits and secure production cookies.
- Clean Node 24+ installation from lockfile; documented demo/full-stack setup and no required paid subscription.
- Genuine Git history, public repository, runnable release, evidence and remote quality gates.

## Success criteria and verification
14 unit/API/database tests pass; seven browser/accessibility/PDF workflows pass; TypeScript and production build pass; dependency audit has no reported vulnerabilities; public demo loads; release available; GitHub Actions successful. These are observed development criteria, not a validated employment-outcome claim.

## Navigation
Welcome → Overview. Sidebar: Mock interview, Resume studio, Skill gaps, Learning roadmap, Practice lab, Readiness report, Settings. Feedback links encourage the next assessment or milestone rather than creating dead-end scores.

## Risks and boundaries
No email verification/recovery/session revocation; do not use the initial auth implementation as a general production identity provider. Heuristic rubric can be gamed and cannot judge technical correctness. Resume text matching cannot inspect scanned images or PDF visual layout. Practice bank is small; some learning links use a general index. Busy labels are implemented instead of animated skeletons. Managed backend/live AI and automated hosted deployment remain owner-configured; the static demo deliberately needs neither.

## Milestones
Understand and initial plan preceded code. Domain/UI/API implementation followed. Local tests and direct review resolved actual failures. GitHub review/CI verified the review branch; public demo and v1.0.0 shipped. Final form is prepared and awaits user confirmation.
