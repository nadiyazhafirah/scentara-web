# Progress Project — Scentara

| | |
| --- | --- |
| **Nama proyek** | Scentara — Web Toko Parfum Custom |
| **Konteks** | Tugas akhir pelatihan Fullstack Developer, BPVP Padang |
| **Versi** | 2.0.0 |
| **Terakhir diperbarui** | 7 Desember 2026 |
| **Status umum** | Fitur inti selesai, tahap penyempurnaan & persiapan rilis |

Dokumen ini mencatat kemajuan pengerjaan Scentara dibandingkan kebutuhan pada [PRD.md](PRD.md).

---

## 1. Ringkasan Kemajuan

| Area | Status | Progres |
| --- | --- | --- |
| Beranda & Katalog | ✅ Selesai | 100% |
| Racik Parfum Custom | ✅ Selesai | 100% |
| Kuis Aroma | ✅ Selesai | 100% |
| Keranjang & Checkout | ✅ Selesai | 100% |
| Pembayaran (DP 50% / bayar penuh) | ✅ Selesai | 100% |
| Lacak Pesanan, Invoice & Ulasan | ✅ Selesai | 100% |
| Akun Pelanggan (termasuk Google login) | ✅ Selesai | 100% |
| Halaman Admin | ✅ Selesai | 100% |
| Keamanan | ✅ Selesai | 100% |
| Kualitas kode (lint, test, CI) | ✅ Selesai | 100% |
| Dokumentasi | 🟡 Berjalan | 80% |
| Deploy produksi & data toko asli | ⏳ Belum | 0% |

## 2. Status Pemeriksaan Terakhir

Dijalankan pada 7 Desember 2026 di laptop pengembang:

| Pemeriksaan | Perintah | Hasil |
| --- | --- | --- |
| Lint (ESLint) | `npm run lint` | ✅ Lolos, tanpa error |
| Pemeriksaan tipe (TypeScript) | `npm run typecheck` | ✅ Lolos, tanpa error |
| Unit test (Vitest) | `npm test` | ✅ 6 file, 43 test lolos |
| Build produksi | `npm run build` | ✅ Berhasil |

Pemeriksaan yang sama dijalankan otomatis oleh GitHub Actions (`.github/workflows/ci.yml`) setiap push ke `main` dan setiap pull request.

## 3. Ukuran Proyek

| Item | Jumlah |
| --- | --- |
| Halaman (`page.tsx`) | 15 |
| API route (`route.ts`) | 41 |
| Komponen React | 90 file |
| File unit test | 6 (ip-klien, format, harga, pembayaran, pengiriman, racik-pintar) |
| Tabel database | 7 (`users`, `products`, `orders`, `reviews`, `ingredients`, `concentrations`, `settings`) |
| Bucket storage | 2 (`foto-produk`, `bukti-bayar`) |

## 4. Rincian Fitur per Kebutuhan PRD

### 4.1 Beranda & Katalog
- [x] F-01 Beranda: hero, cara kerja, keunggulan, produk terlaris/baru, promosi, testimoni, FAQ
- [x] F-02 Halaman koleksi dengan pencarian dan filter
- [x] F-03 Detail produk: galeri, piramida notes, varian, rating, ulasan
- [x] F-04 Favorit produk

### 4.2 Racik Parfum Custom
- [x] F-10 Pilihan cara meracik (cerita / pilih bahan)
- [x] F-11 Formula dari cerita dengan AI (Claude/Gemini) + fallback formula lokal
- [x] F-12 Pilih hingga 8 bahan, total maksimal 100%, label kadar
- [x] F-13 Jenis parfum, ukuran, bentuk botol, label nama
- [x] F-14 Pratinjau botol 3D (Three.js)
- [x] F-15 Gambaran profil karakter aroma
- [x] F-16 Sesuaikan formula (lebih manis, segar, floral, hangat, lembut, tahan lama)
- [x] F-17 Paket sampel 3 × 2 ml + kode potongan
- [x] F-18 Rincian harga langsung
- [x] F-19 Simpan racikan ke akun

### 4.3 Kuis Aroma
- [x] F-20 Kuis 5 pertanyaan
- [x] F-21 Rekomendasi produk dan saran racikan
- [x] F-22 Teks hasil dipersonalisasi AI + fallback lokal

### 4.4 Keranjang & Checkout
- [x] F-30 Keranjang parfum koleksi & racikan custom
- [x] F-31 Form pesanan dengan wilayah, ekspedisi, dan layanan
- [x] F-32 Perhitungan ongkir berdasarkan berat & tarif wilayah
- [x] F-33 Perhitungan ulang harga di server
- [x] F-34 Halaman pesanan berhasil + tautan WhatsApp
- [x] F-35 Pesan tanpa akun / terhubung ke akun

### 4.5 Pembayaran
- [x] F-40 Bayar penuh (koleksi) dan DP 50% (custom)
- [x] F-41 Unggah bukti transfer
- [x] F-42 Alur status pembayaran
- [x] F-43 Verifikasi admin (terima/tolak/lunas manual)
- [x] F-44 Batal otomatis setelah 24 jam belum dibayar

### 4.6 Lacak Pesanan, Invoice & Ulasan
- [x] F-50 Lacak dengan nomor pesanan + nomor WhatsApp
- [x] F-51 Linimasa status pesanan
- [x] F-52 Invoice yang bisa dicetak
- [x] F-53 Ulasan pembeli untuk pesanan Selesai

### 4.7 Akun Pelanggan
- [x] F-60 Daftar & masuk (WhatsApp/username/email + password)
- [x] F-61 Login Google (panduan di `PANDUAN-GOOGLE-LOGIN.md`)
- [x] F-62 Dasbor akun: profil, favorit, racikan, riwayat pesanan
- [x] F-63 Ganti password mengeluarkan sesi lama

### 4.8 Halaman Admin
- [x] F-70 Login admin
- [x] F-71 Tab Pesanan
- [x] F-72 Tab Laporan + ekspor CSV
- [x] F-73 Tab Produk + unggah foto
- [x] F-74 Tab Ulasan
- [x] F-75 Tab Bahan & jenis parfum
- [x] F-76 Tab Harga, Ongkir & Rekening

### 4.9 Kebutuhan Non-Fungsional
- [x] NF-01 Row Level Security tanpa policy, akses hanya lewat server
- [x] NF-02 Hash password scrypt + cookie sesi bertanda tangan
- [x] NF-03 Pembatasan percobaan login & lacak; IP klien benar di balik proxy
- [x] NF-04 Bukti transfer di bucket privat; header HSTS
- [x] NF-05 Fallback lokal untuk fitur AI
- [x] NF-06 Mode penyimpanan JSON lokal tanpa Supabase
- [x] NF-07 Tampilan responsif, berbahasa Indonesia
- [x] NF-08 Batas unggahan 2,5 MB
- [x] NF-09 CI: lint, typecheck, test, build
- [ ] NF-10 Deploy ke Vercel (belum dilakukan)

## 5. Riwayat Pengerjaan

| Tanggal | Pekerjaan |
| --- | --- |
| 3 Des 2026 | Commit awal proyek Scentara (Next.js + Supabase): seluruh halaman toko, racik, kuis, keranjang, lacak, akun, dan admin |
| 3 Des 2026 | Pembaruan tampilan hero beranda dan perbaikan halaman akun |
| 7 Des 2026 | Tooltip keterangan aroma di hero dan halaman Racik |
| 7 Des 2026 | Merapikan tampilan halaman login admin |
| 7 Des 2026 | Merapikan kode; mengaktifkan fitur Sesuaikan Formula dan Paket Sampel |
| 7 Des 2026 | Menambahkan ESLint dengan aturan resmi Next.js |
| 7 Des 2026 | Menambahkan unit test Vitest dan CI GitHub Actions |
| 7 Des 2026 | Memperbaiki pembacaan IP di balik proxy dan menambah header HSTS |
| 7 Des 2026 | Menyusun dokumen PRD dan Progress |

## 6. Pekerjaan yang Tersisa

| No | Pekerjaan | Prioritas |
| --- | --- | --- |
| 1 | Deploy ke Vercel dan mengisi environment variables produksi | Tinggi |
| 2 | Mengganti nomor rekening, tarif ongkir, dan harga racik contoh dengan data toko asli (Admin → Harga, Ongkir & Rekening) | Tinggi |
| 3 | Meninjau dan menyesuaikan draf Kebijakan Privasi serta Syarat & Ketentuan | Sedang |
| 4 | Uji coba menyeluruh (end-to-end) alur pesanan di lingkungan produksi | Sedang |
| 5 | Menambah unit test untuk kuis dan laporan | Rendah |
| 6 | Menyusun laporan tugas akhir dan bahan presentasi | Tinggi |

## 7. Kendala & Catatan

- Tarif ongkir masih berupa perkiraan per wilayah, belum terhubung ke API ekspedisi.
- Verifikasi pembayaran masih manual oleh admin (belum memakai payment gateway).
- COD dinonaktifkan untuk pesanan baru atas permintaan pemilik toko.
- Fitur AI membutuhkan `ANTHROPIC_API_KEY` atau `GEMINI_API_KEY`; tanpa kunci tersebut aplikasi tetap berjalan dengan formula lokal.
