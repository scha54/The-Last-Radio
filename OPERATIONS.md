# Operations

The Last Radio is a static site. Players' progress lives in their browser, so there is no server data to back up or restore.

## Checks that run automatically
| Check | Where | Fails when |
| --- | --- | --- |
| `npm run validate` (typecheck, lint, tests) | CI on every push and PR, and in both hosts' build command | any test, type or lint error. The host does not publish. |
| `npm run audit` | CI | a high or critical advisory in runtime dependencies, or a bad registry signature |
| Dependabot | GitHub, weekly | opens PRs for npm and Actions updates |
| Uptime workflow | GitHub Actions, hourly | the site is down, lacks the text "The Last Radio", or lacks the CSP or HSTS header |

`npm run audit` needs the network, so it is not part of `validate`. Run it by hand before a release if you work offline.

## One-time setup (maintainer)
1. GitHub: Settings > Secrets and variables > Actions > Variables > add `SITE_URL` (the production URL). The uptime workflow does nothing until this is set. Workflow failure emails go to the account's notification address; keep Actions notifications on.
2. Host: enable deploy previews for pull requests and email on failed deploys.
   - Netlify: Site configuration > Build & deploy > Deploy notifications > "Deploy failed" email. Deploy Previews are on by default for connected repos.
   - Vercel: Project Settings > Git (previews are on by default) and Notifications > failed deployments.
3. GitHub: Settings > Code security > enable Dependabot alerts.

## Deploy
Push to `master`. The host runs `npm run validate && npm run build` and publishes `dist/`. Open the pull request first to get a preview URL.

## Roll back
- Netlify: Deploys > pick the last good deploy > Publish deploy.
- Vercel: Deployments > last good deployment > Promote to Production (or Instant Rollback).
- Either host: `git revert <bad-commit>` and push.

## Security headers
Defined in `netlify.toml` and `vercel.json`, kept identical by `src/config/hostConfig.test.ts`. After a deploy, check with `curl -I <site-url>` and open the site once. Tune to a station and confirm static and speech play with no CSP errors in the browser console. When the Supabase adapter is wired, add its origin to `connect-src` in both files.

## Not done on purpose
- Client error reporting: needs a network endpoint, which conflicts with the offline, no-account rule. Revisit if bug reports need it, and keep it opt-in.
- Recovery objectives, runbooks beyond this file, threat model: tracked as findings F-07 and F-09 in the review report.
