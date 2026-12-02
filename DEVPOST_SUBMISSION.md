# Devpost Submission Draft — Codegeist 2026

> Draf teks submisi. Salin tiap bagian ke field Devpost yang sesuai.
> Kategori: **[pilih di Devpost saat submit — sesuaikan dengan daftar
> kategori resmi Codegeist 2026]**. Semua klaim teknis di bawah ini
> terverifikasi: tes lokal 17/17 PASS dan app sudah live ter-install
> di tenant Jira nyata.

---

## Project name

**ShipShape — Release Readiness for Jira**

## Elevator pitch

Every release has a night-before moment: someone scrolls a Jira board
and asks, *"Is this actually ready to ship?"* — and nobody can prove
the answer. ShipShape answers it on the spot. It scores every Jira
issue against eight weighted readiness checks, rolls the results up
per fix version into a release board, and gives a plain verdict —
READY or NOT READY — with the receipts: which checks failed, why, and
what to fix. One rule keeps it honest: an open blocker vetoes
readiness no matter how high the score climbs.

## The problem

Release readiness in Jira is tribal knowledge. The signals are all
there — missing descriptions, unestimated work, issues with no owner,
no due date, silent blockers — but they are scattered across fields,
links, and subtasks that nobody audits one by one. Teams discover the
gaps at the worst possible time: in the release meeting, or after
shipping. Existing dashboards count issues; they don't judge them.

## The solution

ShipShape is an Atlassian Forge app that turns readiness into a
computed, explainable verdict:

- **Issue panel** — a score ring, a READY / NOT READY verdict, and a
  per-check pass/fail list with a concrete fix hint for every failure
  ("Description is 12 characters (min 40)", "Blocked by SD-7").
- **Release board (project page)** — pick a fix version and see
  totals, average score, the top blockers across the release, and a
  per-issue readiness table.
- **Admin settings** — tune the minimum passing score (default 70),
  the acceptance-criteria label (default `acceptance-criteria`),
  check weights, which checks are *required*, and disable checks
  that don't fit your workflow. Settings persist in Forge storage.

**The eight checks:** descriptive summary · substantive description
(≥ 40 characters) · acceptance criteria present (in the description,
or via the configured label) · story-point estimate · assignee ·
due date · no open blockers · subtasks completed. Checks are
weighted; required checks act as vetoes — by default, an unresolved
blocker makes an issue NOT READY even at a numeric score of 100.

## What makes ShipShape different

Two things a checklist app does not do:

1. **A Rovo agent that answers the release question in plain words.**
   ShipShape ships a Rovo agent — the *ShipShape Release Advisor* —
   backed by a Forge action (`GET` release-readiness). Ask Rovo *"Is
   v1.0 ready to ship, and what is blocking it?"* and the agent calls
   the action, which computes the live verdict and returns the counts,
   the top blocking checks, every not-ready issue with what it is
   missing, and the forecast. The agent is prompted to answer verdict
   first and to never invent data — it narrates only what the action
   returned.
2. **A readiness trend with an honest forecast.** Every day (scheduled
   trigger) and every time the board is opened, ShipShape snapshots the
   version's score into Forge storage. The release board charts the
   average score over time and forecasts days-to-ready from the actual
   fix rate — and when there is not yet enough history, it says
   "collecting data" instead of faking a date. Teams stop asking "are
   we nearly ready?" and start seeing it.

## How it works — Forge architecture

ShipShape is built entirely on Atlassian Forge (Node.js 22 runtime)
and is **read-only against Jira by design**: the manifest requests
only `read:jira-work` and `storage:app` scopes. It never writes to
your Jira data.

```
manifest.yml            Forge modules, resources, scopes
src/
  index.js              The ONLY file that touches the Forge runtime
  resolvers.js          Resolver factory with injected dependencies
                        (getReadiness, getVersionReport,
                         getConfig, saveConfig)
  jira.js               Jira REST v3 payload -> normalized issue
                        (ADF rich text -> plain text, Blocks links
                        -> blocker list, subtask rollup)
  config-store.js       Forge storage backend (+ in-memory backend
                        used by tests)
  domain/
    checks.js           The eight readiness checks — pure functions
    readiness.js        Weighted scoring engine + version rollup
static/
  issue-panel/          Custom UI: score ring + checklist
  project-page/         Custom UI: release board
  admin-page/           Custom UI: settings (useAsConfig)
  */bridge.js           Bridge shim (see below)
test/                   node:test suites — 17 tests
```

- **Custom UI + bridge.** The three frontends are plain HTML/JS
  served as Forge static resources. They talk to the backend
  exclusively through `@forge/bridge`'s `invoke()`. A small bridge
  shim lets the same UI run outside Jira in a clearly-labeled
  **demo mode** with sample data — so the interface can be previewed
  locally without a tenant — while the production bundle
  (`npm run build:bridge`, esbuild) wires the real `@forge/bridge`.
- **A scoring engine with no I/O.** Every check is a pure function of
  a normalized issue object. The engine doesn't know Jira exists,
  which is why the entire rule set is unit-tested with zero network,
  zero tenant, and zero mocks of the platform.
- **Resolver boundary.** `src/index.js` is the single file that
  imports `@forge/api` / `@forge/resolver`; everything else receives
  its dependencies injected. Swapping the storage backend or the
  Jira client never touches the domain logic.

## Technical challenges & accomplishments

- **17/17 unit tests passing**, covering the scoring engine, the
  Jira payload mapping (including ADF documents and Blocks link
  direction), the resolvers, and manifest structure — plus a
  one-command local gate (`npm run check`) that also runs a secret
  scan over the tree.
- **Live deployment, not a mockup.** ShipShape is registered,
  deployed, and installed on a real Jira Cloud tenant
  (`loyangeka.atlassian.net`) with the standard Forge CLI pipeline
  (`forge login → register → deploy → install`). Getting there
  surfaced real platform lessons we solved and documented: Forge's
  manifest linter requires an `icon` on `jira:issuePanel` (a
  `thumbnail` URL is not a substitute), and first-time registration
  requires a Developer Space before an app id is issued.
- **The veto rule.** Weighted scores alone let a blocked issue look
  "92% ready". Making required checks override the numeric score —
  and explaining that veto in the UI — is the design decision that
  makes the verdict trustworthy.
- **Zero-write safety.** The app can be installed by a cautious
  admin: two scopes, no write access to issues, no external network
  calls, no secrets anywhere in the repo (configuration is via
  `forge variables`, documented in `.env.example`).

## What's next

Pagination for version reports beyond the first 100 issues, a
dashboard gadget surface, per-project rule presets, and a
"release risk" trend view built on stored daily snapshots.

## Testing guide for judges

**Option A — install it on your own Jira Cloud site (recommended).**
You need Node.js 20+, the Forge CLI, and a Jira Cloud site where
you are an admin:

```bash
git clone https://github.com/loyangeka/shipshape-jira
cd shipshape-jira
npm install
npm install -g @forge/cli
forge login
npm run build:bridge
forge register          # writes YOUR app id into manifest.yml
forge deploy --environment development
forge install --environment development   # choose your Jira site
```

Then create two or three issues as described in
[`DEMO_DATA_GUIDE.md`](DEMO_DATA_GUIDE.md) (one complete, one
blocked, one empty) and open any issue: the **ShipShape Readiness**
panel appears in the issue view. The release board lives on the
project page; rule settings live in Jira admin → Apps →
ShipShape Settings.

**Option B — verify the engine locally, no Atlassian account.**

```bash
npm install
npm run check     # manifest + syntax + secret scan + 17 tests
```

Expected output: `ALL CHECKS PASSED`, 17 passing / 0 failing. You
can also preview each UI screen in demo mode with any static file
server, e.g. `npx serve static/issue-panel`.

**What to look for**

1. A complete issue scores 100 and reads **READY**.
2. Link an open issue as a blocker: the verdict flips to
   **NOT READY** with the blocker named — even if everything else
   passes. That veto is the heart of ShipShape.
3. Remove the description from an issue: the checklist shows the
   exact character count and the fix hint.
4. In admin settings, raise the minimum score to 90 and watch
   borderline issues change verdict.

**Live reference.** The author's own installation runs on
`loyangeka.atlassian.net` (Jira tenant — visible only to its
members, which is why Option A exists). The full source, tests, and
setup docs are public:

- Repository: https://github.com/loyangeka/shipshape-jira

## Built with

Atlassian Forge · Node.js 22 · Forge Custom UI · `@forge/bridge` ·
`@forge/api` · Jira Cloud REST API v3 · `node:test` · esbuild
