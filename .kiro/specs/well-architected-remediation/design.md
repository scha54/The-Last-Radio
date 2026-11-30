# Design: Well-Architected remediation

No AWS services. Everything is npm scripts, host config, GitHub Actions and one Markdown file. All changes are reversible config.

## Decisions
| Decision | Choice | Why |
| --- | --- | --- |
| Where audit runs | New script `audit`; `validate` unchanged | The report suggested adding audit to `validate`. That makes `validate` fail offline and the project must work offline (R2.5). CI runs both. |
| Audit scope | `npm audit --omit=dev --audit-level=high` | Only runtime deps ship to players. Dev-tool advisories would block deploys without protecting users. |
| Host build gate | `npm run validate && npm run build` | Smallest change that makes tests block deploys on both hosts. |
| Uptime check | Scheduled GitHub Action with `curl` | No new service, no account, email via GitHub. 15-minute floor is not guaranteed by GitHub, so the schedule is hourly. |
| Error reporter | Not built | Needs a network endpoint, conflicts with offline rule. Revisit if needed. |
| CSP style | `style-src 'self' 'unsafe-inline'` | Components use React `style` props and the noise texture is a `data:` URL. No inline scripts, so `script-src 'self'` is strict. |

## Files
- `package.json`: add `audit` script.
- `.github/workflows/ci.yml`: validate, audit, build on push and PR. Node 24, `npm ci`, read-only token.
- `.github/workflows/uptime.yml`: hourly and manual, uses `vars.SITE_URL`.
- `.github/dependabot.yml`: npm and github-actions, weekly.
- `netlify.toml`: build command and `[[headers]]` for `/*`.
- `vercel.json`: `buildCommand` and `headers`.
- `src/config/hostConfig.test.ts`: parity test between the two host configs and header requirements.
- `OPERATIONS.md`, `README.md` link.

## Header set
```
Strict-Transport-Security: max-age=63072000; includeSubDomains
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
X-Frame-Options: DENY
```
If Supabase sync is wired later (F-06), add its origin to `connect-src` in both files. The parity test covers the change.

## Testing
- Unit: parity test reads both config files and compares header names and values.
- Manual after deploy: `curl -I <site>` shows headers; open the site, tune, hear static and speech with the console free of CSP errors.
- Build check: no `<script>` without `src` in `dist/index.html`.
