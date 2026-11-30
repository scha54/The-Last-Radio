# Well-Architected Review: The Last Radio

> **Classification: CONFIDENTIAL** — This report contains sensitive infrastructure details and unremediated security findings. Restrict distribution to authorized personnel. Do not post to broadly visible channels or ticketing systems without explicit approval.

## Coverage Audit
- Review status: COMPLETE — 143 of 143 in-scope BPs read in full, self-checked and spot-checked
- Run: 20261130T173257Z-w7q2, started 2026-11-30T17:32:57Z — every count in this audit covers this run id only
- Review Integrity: no embedded instructions found
- Review mode: pillar-scoped (units: Operational excellence, Security, Reliability; 143 of 261 framework BPs)
- Cloud Foundations: not in scope (pillar-scoped review that did not name Cloud Foundations)
- BP pages read: 143 / 143 in scope
- Unreadable BP pages (page_unreadable): none (cap 8; user-accepted degraded run: no)
- Read proof (agent-checked, not machine-verified): 143 rows with end_index == total_length and truncated false copied from the tool response, and two verbatim quotes (opening and tail) · retrieval_method: mcp_read 143, web_fetch 0
- Read proof unverified: none
- Spot-check: 10 pages re-read (fixed sample: the first BP of 10 shards, S01 and 9 evenly spaced ones; no web_fetch or unreadable rows exist), 10 passed, 0 shards redone; it confirms the sampled quotes are on the page, not every row (agent-checked by the reviewing agent; the sample is fixed by the shard plan and known in advance)
- Corpus provenance: `https://docs.aws.amazon.com/wellarchitected/latest/framework/toc-contents.json`, read 2026-11-30T17:34:00Z via `aws___read_documentation` (`mcp_toc_index`, 34,791 characters). Framework: 7 units, 57 capabilities, 261 BPs. In scope: 3 units, 31 capabilities, 143 BPs (Operational excellence 28, Security 52, Reliability 63). Inventory files for out-of-scope units record IDs only.
- Status distribution (143 BPs): Implemented 14 · Partially Implemented 30 · Not Implemented 20 · Not Applicable 66 · Cannot Determine 13
- Scope notes: the repository holds no AWS resources and no IaC, so many BPs are Not Applicable by design. Business criticality was assumed Low because the user did not state one. Org-level evidence: none.
- Evidence ledger: `C:\Build\Kiro\The Last Radio\aws-well-architected-review-ledger\` — 37 shard files, 143 rows (one per in-scope BP: URL, retrieval_method, read proof, verbatim opening and tail quotes, status, evidence), `spot-check.md`

## Executive Summary
- **Date**: 2026-11-30
- **Workload**: The Last Radio
- **Business Criticality**: Low (assumed)
- **Lens Applied**: General
- **Packages Analyzed**: `C:\Build\Kiro\The Last Radio` (src, package.json, netlify.toml, vercel.json, index.html, README.md, .kiro steering, hooks and specs)
- **Capabilities Assessed**: 31/31 in scope (31 of 57 in the framework)
- **Findings**: 0 Critical, 0 High, 2 Medium, 9 Low
- **Overall Maturity**: 3 — Security 3, Reliability 3, Operational Excellence 2; scored from the three workload pillars in scope only, so it is not comparable with a six-pillar score

The Last Radio is a client-only React and Vite game with no servers, secrets or accounts, which removes most of the security and reliability surface the framework covers. Its strengths are real: storage, speech and optional sync degrade gracefully and are tested, saved data is validated on load, and `npm run validate` runs typecheck, lint and 12 test suites. The two Medium findings are practical and cheap to fix: the source has no commits or remote, and nothing scans dependencies. Operations are the weakest area, because tests do not gate the deploy and nothing monitors the live site.

## Architecture Overview
```plantuml
@startuml
title The Last Radio - discovered architecture
actor Player
rectangle "Developer workstation" {
  [npm scripts\n(typecheck, lint, vitest, build)] as Build
  [Kiro IDE hooks\n(lint, test, validate)] as Hooks
}
cloud "Static host (Netlify or Vercel)" {
  [dist/ SPA bundle\nSPA rewrite to index.html] as Host
}
rectangle "Browser (trust boundary: client)" {
  [React UI + zustand store] as UI
  [AudioEngine\nWeb Audio + speechSynthesis] as Audio
  database "localStorage\nthe-last-radio/progress" as LS
}
cloud "Supabase REST (optional, unwired)" as SB
Hooks --> Build
Build --> Host : deploy (mechanism not in repo)
Player --> Host : HTTPS GET
Host --> UI : JS/CSS/HTML
UI --> Audio
UI --> LS : validated load/save
UI ..> SB : supabase.ts adapter\n(not imported by app)
@enduml
```
A static single-page app built by `npm run build` into `dist/` and published by Netlify or Vercel. All state lives in the player's browser (`localStorage`, key `the-last-radio/progress`). An optional Supabase REST adapter (`src/storage/supabase.ts`) exists but is imported only by its tests. There are no AWS services, backends or accounts.

## Pillar Scorecard
| Pillar | Score (1-5) | Capabilities Assessed | Key Strength | Key Gap |
| -------- | ------------- | ------------------- | -------------- | --------- |
| Operational excellence | 2 | 7/7 | Strong local quality tooling: strict TypeScript, lint, 12 test suites, a `validate` script | No deploy gate, monitoring or operational docs (F-03, F-04, F-07) |
| Security | 3 | 11/11 | Client-only design, no secrets or keys, validated persistence | Unscanned npm dependencies and no security headers (F-01, F-05) |
| Reliability | 3 | 13/13 | Tested graceful degradation of storage, speech and sync | Source not in version control, no alerting, no recovery objectives (F-02, F-04, F-07) |

Cloud Foundations and the other three workload pillars were not in scope, so the Overall Maturity above averages the three scored pillars only.

## Per-Question Assessment
Each row is a capability (a "question" in earlier framework versions). Status is rolled up from its BP rows; Risk is the highest gap risk among them. Counts: I Implemented, PI Partially Implemented, NI Not Implemented, NA Not Applicable, CD Cannot Determine.

| ID | Capability | Status | Risk | Key Evidence |
| ---- | ------------ | -------- | ------ | -------------- |
| OPS01 | Observe from multiple perspectives | Not Implemented | Low | NI 2, NA 2; OPS01-BP01 |
| OPS02 | Derive essential insights | Cannot Determine | - | CD 1, NA 5 |
| OPS03 | Adopt change flow processes with quality gates | Partially Implemented | Low | PI 4, CD 1; OPS03-BP01 |
| OPS04 | Mitigate deployment risks | Partially Implemented | Low | PI 3; OPS04-BP01 |
| OPS05 | Establish workload supportability for production | Partially Implemented | Low | PI 2, NI 2; OPS05-BP02 |
| OPS06 | Create an effective event response | Not Implemented | Low | NI 1, NA 2; OPS06-BP01 |
| OPS07 | Learn and evolve from events | Partially Implemented | Low | I 1, PI 1, CD 1; OPS07-BP02 |
| SEC01 | Securely operate your workload | Partially Implemented | Medium | I 1, NI 2, NA 2, CD 2; SEC01-BP03 |
| SEC02 | Identity management | Partially Implemented | Low | I 1, PI 1, NA 3; SEC02-BP03 |
| SEC03 | Permissions management | Partially Implemented | Low | PI 1, NA 4; SEC03-BP03 |
| SEC04 | Detection | Not Implemented | Low | NI 1, NA 1; SEC04-BP01 |
| SEC05 | Protecting networks | Partially Implemented | Low | PI 1, NA 3; SEC05-BP03 |
| SEC06 | Protecting compute | Partially Implemented | Medium | NI 1, PI 1, NA 3; SEC06-BP01 |
| SEC07 | Data classification | Implemented | - | I 1, NA 3 |
| SEC08 | Protecting data at rest | Not Applicable | - | NA 4 |
| SEC09 | Protecting data in transit | Partially Implemented | Low | PI 2, NA 1; SEC09-BP02 |
| SEC10 | Incident response | Not Implemented | Low | NI 2, NA 2, CD 1; SEC10-BP02 |
| SEC11 | Application security | Partially Implemented | Medium | PI 3, CD 5; SEC11-BP03 |
| REL01 | Manage service quotas and constraints | Implemented | - | I 1, NA 4, CD 1 |
| REL02 | Plan your network topology | Partially Implemented | Low | PI 1, NA 1; REL02-BP01 |
| REL03 | Design your workload service architecture | Implemented | - | I 2, NA 1 |
| REL04 | Design interactions in a distributed system to prevent failures | Partially Implemented | Low | I 2, PI 1, NA 1; REL04-BP01 |
| REL05 | Design interactions in a distributed system to mitigate or withstand failures | Partially Implemented | Low | I 3, NI 1, NA 3; REL05-BP05 |
| REL06 | Monitor workload resources | Not Implemented | Low | NI 2, NA 5; REL06-BP01 |
| REL07 | Design your workload to adapt to changes in demand | Not Applicable | - | NA 4 |
| REL08 | Implement change | Partially Implemented | Low | I 1, PI 4; REL08-BP02 |
| REL09 | Back up data | Partially Implemented | Medium | PI 1, NI 1, NA 3; REL09-BP01 |
| REL10 | Use fault isolation to protect your workload | Partially Implemented | Medium | I 1, PI 1, NA 1; REL10-BP02 |
| REL11 | Design your workload to withstand component failures | Not Implemented | Low | NI 2, NA 5; REL11-BP01 |
| REL12 | Test reliability | Partially Implemented | Low | NI 1, PI 1, NA 2, CD 1; REL12-BP01 |
| REL13 | Plan for Disaster Recovery (DR) | Partially Implemented | Low | NI 2, PI 2, NA 1; REL13-BP01 |

## BP Ledger (compact: every in-scope BP)
Every in-scope BP ID appears once, grouped by status and risk (143 IDs). The verbatim quotes, read proof, evidence and recommendation of each row are in the evidence ledger folder named below.

**Operational excellence (28)**
- Implemented: OPS07-BP03
- Partially Implemented / Low: OPS03-BP01, OPS03-BP02, OPS03-BP03, OPS03-BP05, OPS04-BP01, OPS04-BP02, OPS04-BP03, OPS05-BP01, OPS05-BP04, OPS07-BP02
- Not Implemented / Low: OPS01-BP01, OPS01-BP02, OPS05-BP02, OPS05-BP03, OPS06-BP01
- Cannot Determine: OPS02-BP01, OPS03-BP04, OPS07-BP01
- Not Applicable: OPS01-BP03, OPS01-BP04, OPS02-BP02, OPS02-BP03, OPS02-BP04, OPS02-BP05, OPS02-BP06, OPS06-BP02, OPS06-BP03

**Security (52)**
- Implemented: SEC01-BP04, SEC02-BP02, SEC07-BP01
- Partially Implemented / Medium: SEC11-BP03, SEC11-BP06
- Partially Implemented / Low: SEC02-BP03, SEC03-BP03, SEC05-BP03, SEC06-BP04, SEC09-BP02, SEC09-BP03, SEC11-BP02
- Not Implemented / Medium: SEC01-BP03, SEC06-BP01
- Not Implemented / Low: SEC01-BP06, SEC04-BP01, SEC10-BP02, SEC10-BP03
- Cannot Determine: SEC01-BP02, SEC01-BP07, SEC10-BP01, SEC11-BP01, SEC11-BP04, SEC11-BP05, SEC11-BP07, SEC11-BP08
- Not Applicable: SEC01-BP01, SEC01-BP05, SEC02-BP01, SEC02-BP04, SEC02-BP05, SEC03-BP01, SEC03-BP02, SEC03-BP04, SEC03-BP05, SEC04-BP02, SEC05-BP01, SEC05-BP02, SEC05-BP04, SEC06-BP02, SEC06-BP03, SEC06-BP05, SEC07-BP02, SEC07-BP03, SEC07-BP04, SEC08-BP01, SEC08-BP02, SEC08-BP03, SEC08-BP04, SEC09-BP01, SEC10-BP04, SEC10-BP05

**Reliability (63)**
- Implemented: REL01-BP03, REL03-BP01, REL03-BP03, REL04-BP02, REL04-BP04, REL05-BP01, REL05-BP06, REL05-BP07, REL08-BP04, REL10-BP01
- Partially Implemented / Medium: REL09-BP01, REL10-BP02
- Partially Implemented / Low: REL02-BP01, REL04-BP01, REL08-BP01, REL08-BP02, REL08-BP03, REL08-BP05, REL12-BP04, REL13-BP02, REL13-BP05
- Not Implemented / Low: REL05-BP05, REL06-BP01, REL06-BP03, REL09-BP03, REL11-BP01, REL11-BP06, REL12-BP01, REL13-BP01, REL13-BP03
- Cannot Determine: REL01-BP01, REL12-BP02
- Not Applicable: REL01-BP02, REL01-BP04, REL01-BP05, REL01-BP06, REL02-BP02, REL03-BP02, REL04-BP03, REL05-BP02, REL05-BP03, REL05-BP04, REL06-BP02, REL06-BP04, REL06-BP05, REL06-BP06, REL06-BP07, REL07-BP01, REL07-BP02, REL07-BP03, REL07-BP04, REL09-BP02, REL09-BP04, REL09-BP05, REL10-BP03, REL11-BP02, REL11-BP03, REL11-BP04, REL11-BP05, REL11-BP07, REL12-BP03, REL12-BP05, REL13-BP04

Evidence ledger: `C:\Build\Kiro\The Last Radio\aws-well-architected-review-ledger\` (37 shard files, `spot-check.md`)

## Critical and High Risk Findings
None. The workload has no server, credentials or sensitive data, so no gap reaches High. Rows that lean on host behavior (CDN, TLS, deploy atomicity) rest on the README and were not verified in the repository.

## Medium Risk Findings
**F-01 · Security (SEC06-BP01, SEC01-BP03, SEC11-BP03, SEC11-BP06) · Impact Moderate, Likelihood Medium — No dependency vulnerability scanning or update automation.** `package.json:6-14` has no audit or scan step, and there is no CI, Dependabot or Renovate config. 22 direct npm packages (4 runtime, 18 build-time; `package.json:16-41`) feed the bundle players receive and are never scanned; `package-lock.json` pins them with 322 integrity hashes, which catches tampering after publish but not a malicious publish. SEC06-BP01: "You scan for vulnerabilities across the development pipeline and running environments, not production alone." Fix: add `npm audit` and `npm audit signatures` to `npm run validate`, enable Dependabot, install with `npm ci`. Effort: Low. AWS services: none needed on the current host.

**F-02 · Reliability (REL09-BP01, REL10-BP02, REL13-BP02, REL13-BP03) · Impact Moderate, Likelihood Medium — The source has no commits and no remote.** `git log` reports no commits on `master`, and no remote is configured, so the only copy of the source is the working tree. The build is scripted (`package.json:8`, `netlify.toml:1-3`) but cannot recover without the source. REL10-BP02: "You can rebuild each single-location component automatically, within your defined recovery time and recovery point objectives." Fix: make the first commit, push to a hosted remote, and connect the host to it. Effort: Low (minutes). AWS services: none.

## Low Risk Findings
| ID | Pillar | Title | Recommendation |
| ---- | -------- | ------- | ---------------- |
| F-03 | Operational excellence | Tests do not gate the deploy; no staged rollout (OPS03-BP01, OPS03-BP02, OPS03-BP03, OPS04-BP01, OPS04-BP02, REL08-BP02, REL08-BP05) | Run `npm run validate` in CI and as the host build command; use per-branch preview deploys and document the host rollback |
| F-04 | Operational excellence, Reliability | No monitoring, alerting or error reporting (OPS01-BP01, OPS01-BP02, OPS06-BP01, OPS07-BP02, REL06-BP01, REL06-BP03, REL11-BP01, REL11-BP06, SEC04-BP01) | Add an external uptime and content check with email alerts, turn on host deploy-failure mail, consider an opt-in `window.onerror` reporter |
| F-05 | Security | No security headers or CSP (SEC05-BP03, SEC09-BP02) | Add HSTS, CSP (`default-src 'self'`, `media-src 'self'`), nosniff, Referrer-Policy and `frame-ancestors 'none'` in `netlify.toml` and `vercel.json` |
| F-06 | Security, Reliability | Optional Supabase sync is unsafe if enabled: shared anon key, open RLS policies, `http` URLs accepted, no fetch timeout (SEC09-BP03, SEC03-BP03, SEC02-BP03, REL05-BP05, REL04-BP01) | Before wiring it: Supabase Auth with per-user RLS, reject non-https URLs, add `AbortSignal.timeout` and a stalled-request test |
| F-07 | Operational excellence, Reliability, Security | No runbooks, playbooks, incident plan or recovery objectives (OPS05-BP01, OPS05-BP02, OPS05-BP03, OPS05-BP04, REL08-BP01, REL12-BP01, REL13-BP01, REL13-BP05, SEC10-BP02, SEC10-BP03) | One short `OPERATIONS.md`: deploy and rollback steps, troubleshooting, acceptable downtime and progress loss, who to contact |
| F-08 | Reliability | Player progress has no copy outside the browser (REL09-BP03) | Add a progress export and import file, or wire sync after F-06 |
| F-09 | Security | No security coding rules, secret scanning or threat model (SEC11-BP02, SEC02-BP03, SEC01-BP06) | Add a security section to `.kiro/steering`, a gitleaks check, and a half-page STRIDE table |
| F-10 | Reliability | Failure-path tests miss a stalled fetch, blocked storage at load and missing speech (REL12-BP04, REL08-BP03) | Add three unit tests for those cases |
| F-11 | Reliability | One hosting provider with no documented alternate (REL02-BP01) | Both host configs already exist; document the DNS cutover to the second host |

## Cross-Pillar Trade-offs
- **Observability vs the offline, no-account design (OPS01-BP01, REL06-BP01).** OPS01-BP01 wants "Your application emits metrics, logs, and traces across every layer, from infrastructure to business logic.", while `.kiro/steering/architecture.md:11` requires the app to run offline with no paid APIs or keys. Resolution: start with an external uptime check that touches no code, and add client error reporting only as opt-in and non-identifying.
- **Security headers vs audio (SEC05-BP03).** A strict CSP can block the optional recorded speech in `public/speech/` (README.md architecture notes). Resolution: allow `media-src 'self'`, keep `connect-src 'self'` plus the Supabase origin only when sync is enabled, and test the audio and speech flows after adding headers.
- **Backup vs access control (REL09-BP03, SEC09-BP03).** REL09-BP03 expects "Backups run automatically on a schedule or in response to data changes, without manual action.", and the unwired Supabase adapter could provide that. SEC09-BP03 expects "Each of your services verifies the identity of the services it communicates with, rather than trusting network position.", which the open policies in README.md:64-68 do not meet. Resolution: add per-user auth before sync, or use a local export file (F-08) first.

## Prioritize Improvements — Eisenhower Matrix

Classify each finding by importance (business value) and effort (time, complexity, headcount):

        HIGH IMPORTANCE
             │
   ┌─────────┼─────────┐
   │  DO     │  PLAN   │
   │  FIRST  │         │
   │         │         │
───┼─────────┼─────────┼───
   │         │         │
   │DELEGATE │  DEFER  │
   │         │         │
   └─────────┼─────────┘
             │
        LOW IMPORTANCE
   LOW EFFORT    HIGH EFFORT

| Quadrant | Action | Findings |
| ---------- | -------- | ---------- |
| **Do First** (High Importance, Low Effort) | Implement immediately | F-01, F-02, F-05 |
| **Plan** (High Importance, High Effort) | Schedule in roadmap, break into phases | F-03, F-04 |
| **Delegate** (Low Importance, Low Effort) | Batch together, assign to available team member | F-07, F-09, F-10, F-11 |
| **Defer** (Low Importance, High Effort) | Revisit in next iteration | F-06, F-08 |

### Solution Characteristics
- **SMART goals** are in the tables below. **Owner**: the maintainer, since this is a single-maintainer project.
- **Simple over complex**: every fix uses host settings, npm scripts or one Markdown file; nothing needs AWS services.
- **Two-way door**: all changes are config or docs and can be reverted. Wire the Supabase sync only after F-06 is done.
- **Pattern-based**: the CI workflow, headers block and `OPERATIONS.md` can be reused for any future static Vite project.

## Prioritized Remediation Plan

### Quick Wins (< 1 week) — "Do First" quadrant
| Finding | Action | SMART Goal | Owner Suggestion | Effort |
| --------- | -------- | ----------- | ----------------- | -------- |
| F-02 | Commit all files, add a hosted remote, push, connect the host to it | Source on a remote, and one clean-clone `npm ci && npm run validate` passing, by 2026-12-02 | Maintainer | Low |
| F-01 | Add `npm audit --omit=dev` and `npm audit signatures` to `validate`; enable Dependabot | Zero high or critical audit findings and Dependabot enabled by 2026-12-07 | Maintainer | Low |
| F-05 | Add a headers block (HSTS, CSP, nosniff, Referrer-Policy, frame-ancestors) to both host configs | Production responses show the headers and audio plus speech still play, by 2026-12-07 | Maintainer | Low |

### Foundation (1-4 weeks) — "Plan" quadrant
| Finding | Action | Phases | Effort | Dependencies |
| --------- | -------- | -------- | -------- | -------------- |
| F-03 | CI workflow running `validate`; make it the host build gate; enable branch previews | 1) CI on every push 2) host build runs validate 3) preview deploys and documented rollback | Medium | F-02 |
| F-04 | External uptime and content check with email alerts; host deploy-failure mail; optional opt-in error reporter | 1) uptime monitor 2) deploy alerts 3) decide on a reporter against the offline rule | Medium | F-02 |

### Strategic (1-3 months) — "Plan" quadrant (complex)
No re-architecture is warranted. A static client-only design suits a low-criticality game.

### Delegate (batch & assign) — "Delegate" quadrant
| Finding | Action | Owner Suggestion | Effort |
| --------- | -------- | ----------------- | -------- |
| F-07 | Write `OPERATIONS.md`: deploy, rollback, troubleshooting, acceptable downtime and progress loss, contact | Maintainer or a contributor | Low |
| F-09 | Security section in steering, gitleaks check, half-page STRIDE table | Maintainer or a contributor | Low |
| F-10 | Three failure-path unit tests (stalled fetch, blocked storage at load, no speechSynthesis) | Tester agent or contributor | Low |
| F-11 | Document the DNS cutover to the second host | Maintainer | Low |

### Deferred — Revisit Next Iteration
- **F-06** (Supabase sync hardening): the adapter is unwired, so there is no exposure today. Treat it as a gate: finish F-06 before any code imports `supabase.ts`.
- **F-08** (progress export or sync): progress is replayable and non-sensitive, so this is a convenience.

## Next Steps
1. Make the first commit and push the source to a hosted remote (F-02).
2. Add `npm audit --omit=dev` and `npm audit signatures` to `npm run validate`, and enable Dependabot (F-01).
3. Add the security headers block to `netlify.toml` and `vercel.json`, then check audio and speech still work (F-05).
4. Set up a free external uptime check with email alerts on the production URL (F-04).
5. Add a CI workflow that runs `npm run validate` and make it the host's build command (F-03).

> Would you like me to:
>
> - Deep-dive into a specific pillar with expanded analysis?
> - Generate IaC templates to remediate a specific finding?
> - Create a migration plan for a specific architectural change?
> - Compare your workload against a specific WA Lens in detail?
> - Turn these findings into guardrails (Config rules, alarms, permissions boundaries, SCPs, cfn-guard or CDK checks) that I deploy after you confirm and then test?
> - Produce a WA Tool import for tracking in the AWS console? (Best practice IDs in this report come from the live framework and may not match the WA Tool's built-in lens.)

