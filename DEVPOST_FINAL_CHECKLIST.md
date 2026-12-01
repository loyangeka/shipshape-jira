# Checklist Final Submisi Devpost — Codegeist 2026

Semua isian siap salin untuk formulir Devpost. Status per
**2 Des 2026**: app live, data demo live, video final jadi.
Satu-satunya yang belum ada: URL video YouTube (unggah dulu
file di bagian 1, tempel link-nya ke field Video).

---

## 0. Ringkasan status

| Item | Status |
| --- | --- |
| App Forge live di tenant | ✅ Ter-install di `loyangeka.atlassian.net` (development, v2.0.0) |
| Data demo | ✅ Proyek SD (panel) + proyek SSD (panel + Release Board v1.0) |
| Repository publik | ✅ https://github.com/loyangeka/shipshape-jira |
| Video demo ≤ 60 detik | ✅ File final jadi (lihat bagian 1) — tinggal unggah |
| Kategori Devpost | ⚠️ Pilih dari daftar resmi Codegeist 2026 saat submit (jangan karang) |

## 1. Video demo (field "Video")

- **File:** `output/shipshape-demo-final.mp4`
- **Format:** MP4 (H.264, yuv420p), faststart — langsung muter di HP
- **Resolusi:** 672 × 1210 (portrait), 30 fps
- **Durasi:** 48,4 detik (di bawah batas 60 detik)
- **Ukuran:** 1.840.031 byte (±1,8 MB)
- **Isi:** board SSD → panel SSD-2 (100 READY) → panel SSD-3
  (NOT READY, veto blocker) → Release Board v1.0 → kartu penutup.
  Tanpa audio; caption penjelasan Bahasa Indonesia terbakar di video.
- **Tindakan:** unggah ke YouTube sebagai **Unlisted**, judul
  `ShipShape — Release Readiness for Jira (Codegeist 2026 demo)`,
  lalu tempel URL-nya ke field Video di Devpost.

## 2. Field Devpost — siap salin

### Project name

```
ShipShape — Release Readiness for Jira
```

### Repository URL

```
https://github.com/loyangeka/shipshape-jira
```

Kode app persis seperti yang ter-install live ada di commit
`c25668293fe4cee145bcdc950fe33986925a6802`; commit sesudahnya
hanya memperbarui dokumen panduan demo (kode tidak berubah).

### Testing tenant (untuk field testing / catatan juri)

```
loyangeka.atlassian.net — proyek ShipShape Demo (SSD), Fix Version v1.0
```

### Elevator pitch

```
Every release has a night-before moment: someone scrolls a Jira board and asks, "Is this actually ready to ship?" — and nobody can prove the answer. ShipShape answers it on the spot. It scores every Jira issue against eight weighted readiness checks, rolls the results up per fix version into a release board, and gives a plain verdict — READY or NOT READY — with the receipts: which checks failed, why, and what to fix. One rule keeps it honest: an open blocker vetoes readiness no matter how high the score climbs.
```

### Description (lengkap)

```
## The problem

Release readiness in Jira is tribal knowledge. The signals are all there — missing descriptions, unestimated work, issues with no owner, no due date, silent blockers — but they are scattered across fields, links, and subtasks that nobody audits one by one. Teams discover the gaps at the worst possible time: in the release meeting, or after shipping. Existing dashboards count issues; they don't judge them.

## The solution

ShipShape is an Atlassian Forge app that turns readiness into a computed, explainable verdict:

- **Issue panel** — a score ring, a READY / NOT READY verdict, and a per-check pass/fail list with a concrete fix hint for every failure ("Description is 12 characters (min 40)", "Blocked by SD-7").
- **Release board (project page)** — pick a fix version and see totals, average score, the top blockers across the release, and a per-issue readiness table.
- **Admin settings** — tune the minimum passing score (default 70), the acceptance-criteria label (default `acceptance-criteria`), check weights, which checks are *required*, and disable checks that don't fit your workflow. Settings persist in Forge storage.

**The eight checks:** descriptive summary · substantive description (≥ 40 characters) · acceptance criteria present (in the description, or via the configured label) · story-point estimate · assignee · due date · no open blockers · subtasks completed. Checks are weighted; required checks act as vetoes — by default, an unresolved blocker makes an issue NOT READY even at a numeric score of 100.

## How it works — Forge architecture

ShipShape is built entirely on Atlassian Forge (Node.js 22 runtime) and is **read-only against Jira by design**: the manifest requests only `read:jira-work` and `storage:app` scopes. It never writes to your Jira data.

- **Custom UI + bridge.** The three frontends (issue panel, project page, admin page) are plain HTML/JS served as Forge static resources and talk to the backend exclusively through `@forge/bridge`'s `invoke()`. A bridge shim lets the same UI run outside Jira in a clearly-labeled demo mode with sample data, while the production bundle (`npm run build:bridge`, esbuild) wires the real `@forge/bridge`.
- **A scoring engine with no I/O.** Every check is a pure function of a normalized issue object (`src/domain/`). The engine doesn't know Jira exists, which is why the entire rule set is unit-tested with zero network, zero tenant, and zero platform mocks.
- **Resolver boundary.** `src/index.js` is the single file that imports `@forge/api` / `@forge/resolver`; everything else receives its dependencies injected, so swapping the storage backend or the Jira client never touches the domain logic.

## Technical challenges & accomplishments

- **17/17 unit tests passing**, covering the scoring engine, the Jira payload mapping (including ADF documents and Blocks link direction), the resolvers, and manifest structure — plus a one-command local gate (`npm run check`) that also runs a secret scan over the tree.
- **Live deployment, not a mockup.** ShipShape is registered, deployed, and installed on a real Jira Cloud tenant (`loyangeka.atlassian.net`) with the standard Forge CLI pipeline (`forge login → register → deploy → install`). Getting there surfaced real platform lessons we solved and documented: Forge's manifest linter requires an `icon` on `jira:issuePanel` (a `thumbnail` URL is not a substitute), and first-time registration requires a Developer Space before an app id is issued.
- **The veto rule.** Weighted scores alone let a blocked issue look "92% ready". Making required checks override the numeric score — and explaining that veto in the UI — is the design decision that makes the verdict trustworthy.
- **Zero-write safety.** The app can be installed by a cautious admin: two scopes, no write access to issues, no external network calls, no secrets anywhere in the repo (configuration is via `forge variables`, documented in `.env.example`).

## What's next

Pagination for version reports beyond the first 100 issues, a dashboard gadget surface, per-project rule presets, and a "release risk" trend view built on stored daily snapshots.

## Built with

Atlassian Forge · Node.js 22 · Forge Custom UI · `@forge/bridge` · `@forge/api` · Jira Cloud REST API v3 · `node:test` · esbuild
```

### Instruksi pengujian juri (field "Testing" / testing guide)

```
**Option A — install it on your own Jira Cloud site (recommended).**
You need Node.js 20+, the Forge CLI, and a Jira Cloud site where you are an admin:

    git clone https://github.com/loyangeka/shipshape-jira
    cd shipshape-jira
    npm install
    npm install -g @forge/cli
    forge login
    npm run build:bridge
    forge register          # writes YOUR app id into manifest.yml
    forge deploy --environment development
    forge install --environment development   # choose your Jira site

Then create two or three issues as described in DEMO_DATA_GUIDE.md (one complete, one blocked, one empty) and open any issue: the **ShipShape Readiness** panel appears in the issue view (grid icon "View app actions" → ShipShape Readiness). The release board lives on the project page (add it via the project's "Add to navigation" → Apps if it is not pinned); rule settings live under Administration → Connected apps → ShipShape → Configure. Note: the release board needs a **company-managed** project — team-managed projects have no Versions/Fix Version feature.

**Option B — verify the engine locally, no Atlassian account.**

    npm install
    npm run check     # manifest + syntax + secret scan + 17 tests

Expected output: `ALL CHECKS PASSED`, 17 passing / 0 failing. You can also preview each UI screen in demo mode with any static file server, e.g. `npx serve static/issue-panel`.

**What to look for**

1. A complete issue scores 100 and reads **READY**.
2. Link an open issue as a blocker: the verdict flips to **NOT READY** with the blocker named — even if everything else passes. That veto is the heart of ShipShape.
3. Remove the description from an issue: the checklist shows the exact character count and the fix hint.
4. In admin settings, raise the minimum score to 90 and watch borderline issues change verdict.
```

## 3. Ringkasan hasil audit live (bukti, terverifikasi 2 Des 2026)

Tenant `loyangeka.atlassian.net`, app ter-install (development,
v2.0.0, "Runs on Atlassian"):

| Bukti | Hasil live |
| --- | --- |
| SSD-1 — issue blocker ("Perbaiki koneksi database…") | Skor **62, NOT READY** di Release Board (kurang: acceptance-criteria, estimate, assignee, due-date) |
| SSD-2 — issue lengkap (deskripsi + AC, assignee, 3 pts, due date) | Panel: **100, READY, 8/8 check lolos** |
| SSD-3 — issue kosong + `is blocked by` SSD-1 | Panel: **23, NOT READY** — 6 check gagal, veto eksplisit **"Blocked by SSD-1"** |
| Release Board, Fix Version `v1.0` (proyek SSD) | **3 issues · 1 ready · 2 not ready · avg score 62 · "NO release ready"**; top blockers: acceptance-criteria ×2, estimate ×2, assignee ×2, due-date ×2, description ×1 |
| Admin Settings | Ketemu via Administration → Connected apps → ShipShape → **Configure**; nilai default persis desain: min score **70**, label `acceptance-criteria`, required = `blockers-resolved` saja, tidak ada check yang dimatikan |
| Panel di proyek team-managed (SD) | SD-2 = **100 READY**, SD-3 = **23 NOT READY** — panel jalan di dua tipe proyek; Release Board berdata hanya di company-managed karena team-managed tidak punya Versions |

Catatan framing untuk juri (sudah ada di teks submisi): data demo
**sengaja campuran** — verdict NOT READY dan "NO release ready"
adalah app bekerja benar pada data yang memang belum siap, bukan
kegagalan app.

## 4. Cek terakhir sebelum menekan Submit

- [ ] Video sudah diunggah (YouTube Unlisted) dan URL-nya tertempel
- [ ] Kategori dipilih dari daftar resmi Codegeist 2026
- [ ] Nama proyek + repo URL sesuai bagian 2
- [ ] Elevator pitch + description tertempel tanpa placeholder
- [ ] Batas akhir: **23 Des 2026 03:00 WIB**
