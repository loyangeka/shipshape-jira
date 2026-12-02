# ShipShape — Release Readiness for Jira

An Atlassian **Forge** app prototype (Codegeist 2026) that answers the
question every release manager asks the night before a ship date:
*"Is this actually ready?"* — with a score, a checklist, and receipts.

ShipShape evaluates every Jira issue against eight readiness checks,
rolls the results up per fix version, and lets admins tune the rules.
It is **read-only against Jira** (`read:jira-work` + `storage:app`
scopes only).

## What it does

| Surface | Module | What you get |
| --- | --- | --- |
| Issue panel | `jira:issuePanel` | Readiness score ring, READY / NOT READY verdict, per-check pass/fail with fix hints |
| Project page | `jira:projectPage` | Release board for a fix version: totals, average score, top blockers, per-issue table |
| Admin page | `jira:adminPage` | Configure minimum score, acceptance-criteria label, required checks, disabled checks (persisted in Forge storage) |

The eight checks: descriptive summary · substantive description ·
acceptance criteria · story-point estimate · assignee · due date ·
no open blockers · subtasks completed. Checks carry weights; some can
be marked **required** (an unresolved blocker vetoes readiness no
matter how high the numeric score is).

## Architecture

```
manifest.yml            Forge modules, resources, scopes (nodejs22.x)
src/
  index.js              ONLY file touching the Forge runtime; wires deps
  resolvers.js          Resolver factory (getReadiness, getVersionReport,
                        getConfig, saveConfig) with injected dependencies
  jira.js               Jira REST payload -> normalized issue (ADF -> text)
  config-store.js       Forge storage backend + in-memory backend (tests)
  domain/
    checks.js           The eight pure readiness checks
    readiness.js        Scoring engine + version rollup (pure, no I/O)
static/
  issue-panel/          Custom UI for the issue panel
  project-page/         Custom UI for the release board
  admin-page/           Custom UI for settings
  */bridge.js           Bridge shim: real @forge/bridge when bundled,
                        labeled demo data for local preview
ui-bridge/bridge.prod.js  esbuild entry that exposes @forge/bridge invoke()
test/                   node:test suites (engine, Jira mapping, resolvers, manifest)
scripts/check.js        One-command local verification (see below)
```

The scoring core is deliberately framework-free: every rule is a pure
function of a normalized issue object, so the whole engine is unit
tested without Jira, without a Forge tenant, and without network.

## Local verification (no Atlassian account needed)

```bash
npm install        # dev deps: esbuild, @forge/bridge (tests need none)
npm run check      # manifest structure + JS syntax + secret scan + tests
npm test           # just the unit tests (17 tests)
```

Expected: `ALL CHECKS PASSED`, 17 passing / 0 failing.

Preview any UI locally with a static server, e.g.
`npx serve static/issue-panel` — without the production bridge bundle
the UI runs in clearly-labeled **demo mode** with sample data.

## Deploy to your own Jira site

Prerequisites: Node.js 20+, a Jira Cloud site where you are an admin,
and the Forge CLI.

```bash
npm install -g @forge/cli
forge login
npm install
npm run build:bridge   # bundle @forge/bridge into each resource folder
forge register         # writes YOUR app id into manifest.yml
forge deploy --environment development
forge install --environment development   # pick your Jira site
forge tunnel           # (dev loop) live-reload while you iterate
```

Configuration (no secrets in this repo — ever):

```bash
# Optional per-environment overrides, stored by Atlassian:
forge variables set --environment development SHIPSHAPE_MIN_SCORE 80
forge variables set --environment development SHIPSHAPE_STORY_POINTS_FIELD customfield_10016
```

See `.env.example` for the full list of understood variables and what
they mean. The app id in `manifest.yml` ships as a placeholder; it is
an identifier, not a credential.

## Honest status

- ✅ Scoring engine, Jira payload mapping, resolvers, admin config
  storage, all three Custom UI screens (polished Atlassian-grade UI).
- ✅ **Rovo agent** ("ShipShape Release Advisor") backed by a GET action
  that answers release-readiness questions from live scores, plus a
  **readiness trend & forecast**: daily snapshots per fix version
  (scheduled trigger + snapshot-on-view) with an honest days-to-ready
  estimate on the release board.
- ✅ 24 local unit tests + structural manifest checks + secret scan.
- ✅ Production bridge bundles build cleanly (`npm run build:bridge`);
  `src/index.js` loads against the real `@forge/api` / `@forge/resolver`.
- ✅ **Live in a real Jira tenant:** registered, deployed, and
  installed on `loyangeka.atlassian.net` via the Forge CLI pipeline
  (2026-12-02). The Jira REST calls follow the documented v3
  issue/search payloads and are covered by mapping tests.
- ⏳ Version report searches the first 100 issues of a version
  (`maxResults=100`); pagination is the obvious next step.
