# Panduan Data Demo — ShipShape

Langkah cepat membuat issue contoh di site **loyangeka.atlassian.net**,
proyek **shipshape-dev (SD)**, supaya panel ShipShape menunjukkan
kontras **READY** vs **NOT READY** untuk screenshot dan video demo.
Total waktu: ±5 menit. Semua langkah dari HP/browser biasa.

> **SUDAH DIBUAT & TERVERIFIKASI LIVE (2 Des 2026):** SD-1 =
> Issue B (blocker, To Do), SD-2 = Issue A → panel **skor 100,
> READY, 8/8 check lolos**, SD-3 = Issue C → panel **skor 23,
> NOT READY, "Blocked by SD-1"**. Panel dibuka lewat ikon grid
> **"View app actions"** di issue view → **ShipShape Readiness**.
> Catatan lapangan: field *Story point estimate* awalnya tidak ada
> di proyek ini — ditambahkan sekali lewat Space settings → Fields
> → Add field, lalu dimasukkan ke layout Task. Panduan di bawah
> tetap berlaku untuk membuat ulang dari nol.

Hasil akhir yang dibuat:

| Issue | Peran | Hasil panel yang diharapkan |
| --- | --- | --- |
| A — "Implementasi ekspor laporan penjualan ke CSV" | Issue lengkap | Skor 100, **READY** ✅ |
| B — "Perbaiki koneksi database yang sering timeout" | Blocker terbuka | Issue biasa (jadi penghambat A? bukan — penghambat C) |
| C — "Upgrade dependensi frontend" | Issue bermasalah | **NOT READY** ❌ (kena veto blocker + banyak check gagal) |

---

## Issue B dulu (blocker-nya)

Blocker harus dibuat sebelum issue C bisa menautkannya.

1. Buka `loyangeka.atlassian.net` → proyek **shipshape-dev**.
2. **Create** → Issue type: Task.
3. Summary: `Perbaiki koneksi database yang sering timeout`
4. Description: boleh singkat, mis. `Koneksi ke database utama putus
   beberapa kali sehari, perlu investigasi pool dan timeout.`
5. **Create**. Biarkan statusnya **To Do** (belum selesai = blocker
   terbuka). Catat key-nya (mis. `SD-2`).

## Issue A — contoh READY

1. **Create** → Task.
2. Summary: `Implementasi ekspor laporan penjualan ke CSV`
   *(aturan check: minimal 10 karakter, tanpa kata placeholder
   seperti "test", "wip", "tbd")*
3. Description — tempel persis ini (memenuhi check deskripsi
   ≥ 40 karakter DAN check acceptance criteria, karena ada frasa
   "Acceptance Criteria" di dalamnya):

   ```
   Fitur ekspor agar tim sales bisa mengunduh laporan penjualan
   bulanan dalam format CSV dari halaman laporan.

   Acceptance Criteria:
   - Given pengguna membuka halaman laporan, when menekan tombol
     Export, then file CSV terunduh berisi data bulan berjalan.
   - File CSV bisa dibuka di Excel tanpa karakter rusak.
   ```

4. Isi field di panel kanan issue:
   - **Assignee:** diri sendiri (Eka Loyang).
   - **Story points:** `3` *(kalau field-nya belum muncul: klik
     menu ••• di kanan atas issue → cari "Story points" /
     "Story point estimate" → tambahkan ke issue)*.
   - **Due date:** pilih tanggal ±1 minggu dari sekarang.
5. Simpan. Issue ini tidak punya blocker dan tidak punya subtask —
   dua check itu otomatis lolos.

**Cek hasilnya:** buka issue A → panel **ShipShape Readiness**
menampilkan ring skor **100** dan verdict **READY**, 8/8 check hijau.
→ Ini screenshot #1.

## Issue C — contoh NOT READY (kena veto)

1. **Create** → Task.
2. Summary: `Upgrade dependensi frontend`
3. Description: **kosongkan** (atau isi sangat pendek, mis. `nanti`)
   → check deskripsi gagal, check acceptance criteria gagal.
4. **Jangan** isi assignee, story points, dan due date
   → tiga check lagi gagal.
5. Tautkan blocker-nya: buka issue C → tombol **Add** (di bawah
   judul) → **Linked issue** → pilih hubungan **`is blocked by`** →
   pilih issue B (`Perbaiki koneksi database...`) → **Link**.
   *(Jalur alternatif: menu ••• kanan atas issue → Add → Linked
   issues.)*

**Cek hasilnya:** buka issue C → panel menampilkan **NOT READY**.
Check "No open blockers" gagal dan karena check itu bersifat
*required*, verdict-nya NOT READY **meskipun** skor angkanya tidak
nol — panel menyebut key blocker-nya secara eksplisit.
→ Ini screenshot #2, dan momen terpenting di video demo.

## Bonus — Release Board (screenshot #3)

> **STATUS TERVERIFIKASI (2 Des 2026):** proyek team-managed
> `shipshape-dev` **tidak punya fitur Releases/Versions sama
> sekali** — tidak ada toggle Releases di Features, tidak ada
> halaman Versions, tidak ada field Fix Version. Jadi version
> `v1.0` **tidak bisa dibuat di proyek ini**, dan Release Board
> akan menampilkan keadaan kosong (0 issues) untuk nama versi apa
> pun. Halaman board-nya sendiri terverifikasi tampil dan berfungsi
> (form nama versi + tombol Check version). Untuk demo Release
> Board **berisi data**, pakai proyek **company-managed** (tipe itu
> punya Versions). **SUDAH DIBUAT (2 Des 2026): proyek
> `ShipShape Demo` (SSD)** — version `v1.0` ada, SSD-1/SSD-2/SSD-3
> terpasang Fix Version `v1.0`, SSD-3 `is blocked by` SSD-1, dan
> Release Board-nya terverifikasi menampilkan data asli:
> **3 issues, 1 ready, 2 not ready, avg score 62, verdict
> "NO release ready"** (SSD-2 = 100 READY, SSD-1 = 62, SSD-3 = 23).
> Halaman Release Board di SSD ditambahkan ke navigasi proyek
> lewat Add to navigation → Apps. Panel SSD-2 juga terverifikasi
> 100 READY 8/8. Untuk video/screenshot board, pakai proyek SSD.

Langkah aslinya (berlaku di proyek company-managed):

1. Di proyek: **Project settings → Versions** → buat version
   bernama `v1.0`.
2. Buka issue A, B, C satu per satu → set field **Fix version** ke
   `v1.0`. *(Kalau field belum muncul, tambahkan lewat menu •••
   seperti story points.)*
3. Buka halaman proyek → halaman **ShipShape Release Board** →
   isi version `v1.0`: tampil total issue, skor rata-rata, daftar
   top blockers, dan tabel readiness per issue.

## Bonus — Halaman Settings (screenshot #4)

Jira **Settings (roda gigi) → Apps → ShipShape Settings**: ubah
*Minimum score* dari 70 ke 90, simpan, lalu kembali ke issue A/B/C
dan tunjukkan verdict borderline bisa berubah mengikuti aturan.

## Urutan rekaman video demo (±60 detik)

1. (0–10 dtk) Buka issue A — ring 100, READY. "Issue yang rapi
   terbukti siap."
2. (10–30 dtk) Buka issue C — NOT READY, veto blocker disebut,
   checklist menunjukkan semua yang kurang beserta petunjuk
   perbaikannya.
3. (30–45 dtk) Release Board v1.0 — ringkasan satu versi sekilas.
4. (45–60 dtk) Settings — geser minimum score; tutup dengan kalimat:
   "ShipShape: readiness yang bisa dibuktikan, bukan ditebak."

## Kalau skor tidak sesuai harapan

- **Story points terbaca 0 padahal sudah diisi:** field story point
  di site baru bisa berbeda id-nya. Atur lewat Forge variables:
  `SHIPSHAPE_STORY_POINTS_FIELD` (lihat `.env.example`), lalu
  `forge deploy` ulang.
- **Panel tidak muncul di issue:** pastikan app sudah ter-install
  (`forge install list`) dan refresh halaman issue; panel muncul di
  kolom kanan / bagian bawah issue view tergantung layout Jira.
- **Acceptance criteria tidak terdeteksi:** check mencari frasa
  "acceptance criteria" atau "given/when/then" di deskripsi, ATAU
  label `acceptance-criteria` pada issue — pakai salah satunya.
