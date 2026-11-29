# Test report
Local execution on 2026-11-29 in Codex desktop:
- TypeScript check and production build passed.
- Vitest: 10/10 unit and API boundary tests passed with local socket permission.
- Playwright: 5/5 workflow tests passed; an additional axe accessibility check passed after contrast fixes. Full combined rerun recorded in evidence logs.
- npm audit: zero reported vulnerabilities at installation/audit time.
- Actual desktop, dark and 390px mobile screenshots captured. Mobile page has no horizontal overflow.

Coverage includes scoring, resume matching, role questions, health, validation, unauthenticated/forged sessions, foreign origins, skills/interview workflow, resume/roadmap persistence/report export, practice filtering/explanations, themes and responsive navigation.

Earlier failures: sandbox socket denials; two mistaken test expectations; unsupported PDF API calls; practice select locator mismatch; axe contrast failures. Fixed and rerun. These initial failures are not represented as passing runs.

Unverified: authenticated persistence against MongoDB; paid live-AI execution; full security penetration testing. No coverage percentage or external review result is claimed. TypeScript is the lint gate in this initial release. Remote CI status is tracked separately.
