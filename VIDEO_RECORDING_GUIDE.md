# Panduan Rekaman Video Demo — ShipShape (maks 60 detik)

Video demo untuk submisi Devpost Codegeist 2026. Syarat hackathon:
video **di bawah 1 menit**, diunggah sebagai URL YouTube/Vimeo.
Rekam **setelah** data demo siap (lihat `DEMO_DATA_GUIDE.md`:
Issue B blocker, Issue A READY, Issue C NOT READY, Fix Version
`v1.0`, Release Board terisi).

> **STATUS TERVERIFIKASI (2 Des 2026):** data demo SUDAH live —
> SD-2 panel **100 READY**, SD-3 panel **23 NOT READY** ("Blocked
> by SD-1"), halaman **ShipShape Settings** ketemu lewat
> Administration → Connected apps → ShipShape → **Configure**
> (nilai default: min score 70, required = blockers-resolved).
> Satu-satunya yang beda dari rencana: proyek team-managed SD
> **tidak bisa punya version**, jadi adegan Release Board di SD
> menampilkan keadaan kosong — filmkan apa adanya sebagai bukti
> board-nya jalan, ATAU pakai proyek company-managed berisi
> version `v1.0` untuk adegan board berdata (lihat catatan di
> `DEMO_DATA_GUIDE.md`).

## Persiapan (5 menit sebelum rekam)

- Rekam dari **desktop browser** kalau bisa (Jira tampil penuh;
  ShipShape adalah app desktop-first). Kalau hanya HP: pakai mode
  landscape dan zoom out sampai panel kanan issue terlihat.
- Buka 4 tab lebih dulu, urut sesuai naskah:
  1. Issue A (READY) — panel ShipShape terbuka.
  2. Issue C (NOT READY) — panel ShipShape terbuka.
  3. Project page → ShipShape Release Board, version `v1.0`.
  4. Jira Settings → Apps → ShipShape Settings.
- Matikan notifikasi, mode pesawat + WiFi, brightness penuh.
- Resolusi rekaman 1080p; rekam layar bawaan HP/PC cukup.
- Latihan sekali jalan tanpa rekam — target 50–55 detik, jangan
  mepet 60.

## Naskah & urutan adegan (±55 detik)

| Waktu | Layar | Yang ditunjukkan | Narasi (ucapkan / jadikan teks) |
| --- | --- | --- | --- |
| 0–8 dtk | Issue A | Ring skor **100**, verdict **READY**, 8/8 check hijau | "ShipShape menjawab satu pertanyaan sebelum rilis: apakah issue ini benar-benar siap? Issue yang lengkap: skor 100, READY." |
| 8–28 dtk | Issue C | Verdict **NOT READY**, check blocker gagal dan disebut key-nya, daftar check lain yang gagal + petunjuk perbaikannya | "Issue ini kelihatan sepele — tapi dia diblokir issue lain, deskripsinya kosong, tidak ada estimasi. ShipShape men-veto: NOT READY, dan menunjukkan persis apa yang kurang." |
| 28–42 dtk | Release Board `v1.0` | Total issue, skor rata-rata, top blockers, tabel per issue | "Di level rilis, semua issue versi v1.0 terangkum: rata-rata kesiapan dan blocker terbesar sekilas terlihat." |
| 42–52 dtk | Settings | Geser **Minimum score** 70 → 90, simpan | "Aturannya bisa diatur tiap tim: ambang skor, label acceptance criteria, check wajib." |
| 52–58 dtk | Kembali ke Issue A | Panel READY sekali lagi | "ShipShape: readiness yang bisa dibuktikan, bukan ditebak." |

## Tips pengambilan

- Gerakkan kursor/scroll **pelan**; berhenti 1 detik di setiap
  angka penting (ring skor, verdict, baris blocker).
- Jangan tampilkan tab/layar di luar Jira dan repo — tidak ada
  kredensial apa pun yang boleh masuk frame.
- Kalau salah di tengah, lanjut saja; potong di editor lebih cepat
  daripada mengulang dari nol. Sisakan 2 detik hening di awal dan
  akhir untuk dipotong.
- Teks narasi boleh dibacakan (voice over) atau ditempel sebagai
  caption di editor — pilih satu, jangan keduanya berbarengan.

## Setelah rekam

1. Potong ke ≤ 58 detik, pastikan awal video langsung Issue A
   (tanpa layar loading kosong).
2. Unggah ke YouTube sebagai **Unlisted**, judul:
   `ShipShape — Release Readiness for Jira (Codegeist 2026 demo)`.
3. Tempel URL-nya ke field video di draf Devpost
   (`DEVPOST_SUBMISSION.md`) saat submit.
