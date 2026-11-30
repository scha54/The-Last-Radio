# Requirements: Well-Architected remediation (Do First and Plan)

Source: `aws-well-architected-review-report.md` (2026-11-30). Scope: F-01, F-02, F-03, F-04, F-05.
Out of scope: F-06 to F-11 (Delegate and Defer quadrants).

## R1. Source in version control (F-02)
1. The source has at least one commit and a hosted remote that holds it.
   - Status: already met. `master` is at `683992e` and tracks `origin/master` (`github.com/scha54/The-Last-Radio`). No work needed beyond verifying in a clean clone (R3.4).

## R2. Dependency scanning and update automation (F-01)
1. `npm run audit` fails on any high or critical advisory in production dependencies.
2. `npm run audit` also verifies registry signatures (`npm audit signatures`).
3. Dependabot opens update PRs for npm and for GitHub Actions weekly.
4. CI installs with `npm ci`, never `npm install`.
5. Local `npm run validate` stays usable offline. Network-dependent audit runs in CI only.

## R3. CI gate and deploy gate (F-03)
1. A GitHub Actions workflow runs on every push and pull request: `npm ci`, `npm run validate`, `npm run audit`, `npm run build`.
2. Both hosts run `npm run validate` before the build, so a failing test blocks the deploy.
3. Pull requests get host preview deploys (host setting, documented).
4. A clean clone passes `npm ci && npm run validate`.
5. The rollback procedure for each host is documented.

## R4. Monitoring and alerting (F-04)
1. A scheduled GitHub Actions workflow requests the production URL, checks for HTTP 200 and for the text `The Last Radio`, and fails otherwise. GitHub's workflow-failure email is the alert.
2. The workflow is skipped cleanly when the repository variable `SITE_URL` is unset.
3. Host deploy-failure email is documented as a host setting.
4. An opt-in client error reporter is not built. The decision and reason are recorded (offline, no-account rule in `architecture.md`).

## R5. Security headers (F-05)
1. Both `netlify.toml` and `vercel.json` send, on every path: `Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `X-Frame-Options: DENY` (CSP `frame-ancestors 'none'` covers modern browsers).
2. The CSP allows what the app uses: own scripts, inline style attributes, `data:` images, own media (`public/speech/`), own fetches. It allows no third-party origin.
3. A unit test fails if the two host configs drift apart or lose a required header.
4. The built `dist/index.html` contains no inline script, so `script-src 'self'` holds.

## R6. Documentation
1. `OPERATIONS.md` covers deploy, rollback, CI, monitoring setup and how to read the headers.
2. README links to it.
