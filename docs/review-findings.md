# Review findings
1. PDF.js typing mismatch: replaced unsupported init flag and document destroy call with supported loading-task destroy.
2. Development server inaccessible inside sandbox: restarted with network permission and verified browser access.
3. Incorrect test expectations: readiness rounds 38/4 to 10; job-description tokens are normalized to lowercase. Corrected assertions to reflect documented logic.
4. Production server bound to loopback: changed production binding to 0.0.0.0.
5. Theme did not persist: store theme preference in local storage.
6. Streak only showed one day: replaced with consecutive-day calculation.
7. Dense initial source: formatting pass applied before release.
Known product limits are disclosed in README rather than represented as verified AI intelligence.
8. Axe found muted-text contrast below WCAG AA: darkened neutral labels, eyebrow and step colors; lightened decorative-card subtitle. Dashboard axe check passed after fixes.
9. Resume keywords were case-duplicated and substring-based: deduplicate case-insensitively and use token boundaries to distinguish Java from JavaScript.
10. Seeded skills created initial readiness without a user assessment: start with no selected skills and a zero baseline.
11. Real MongoDB tests added; initial startup timeout resolved on rerun and allowance increased to 30 seconds. Unicode password byte limit enforced to avoid bcrypt truncation.
12. PDF extraction succeeded but exact wrapping-label text changed with textarea content; use the stable accessible textbox role. Valid PDF extraction and invalid-file recovery now pass.

