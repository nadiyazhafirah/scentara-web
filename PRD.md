# Product Requirements Document (PRD) — Scentara

| | |
| --- | --- |
| **Nama produk** | Scentara — Web Toko Parfum Custom |
| **Versi** | 2.0.0 |
| **Jenis dokumen** | Product Requirements Document |
| **Konteks** | Tugas akhir pelatihan Fullstack Developer, BPVP Padang |
| **Teknologi** | Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Supabase (PostgreSQL + Storage), Three.js, Claude/Gemini API |
| **Status** | Diimplementasikan |

---

## 1. Ringkasan

Scentara adalah aplikasi web toko parfum yang memungkinkan pelanggan **membeli parfum koleksi siap pakai** sekaligus
**meracik parfum sendiri** (custom) dengan memilih bahan aroma, jenis/kadar parfum, ukuran, bentuk botol, dan label nama.
Pelanggan yang bingung memilih dibantu oleh **kuis aroma** dan **AI** yang mengubah cerita/suasana menjadi formula parfum.

Pesanan dibayar melalui transfer bank (DP 50% untuk racikan custom), dikonfirmasi lewat WhatsApp, dan dapat dilacak
statusnya secara online. Pemilik toko mengelola pesanan, pembayaran, katalog, bahan, harga, ongkir, ulasan, dan laporan
penjualan melalui halaman admin.

## 2. Latar Belakang & Masalah

1. **Parfum racikan dijual secara manual.** Toko parfum isi ulang/racikan umumnya menerima pesanan lewat chat, sehingga
   pelanggan sulit membayangkan hasil racikan dan harga sering dihitung manual.
2. **Pelanggan awam tidak paham istilah parfum** (top/heart/base note, EDT vs EDP), sehingga ragu untuk memesan racikan.
3. **Pencatatan pesanan & pembayaran tersebar** di chat dan catatan, rawan terlewat (bukti transfer, DP, pelunasan).
4. **Risiko racikan tidak sesuai selera** membuat pelanggan enggan membeli botol penuh.

## 3. Tujuan

| No | Tujuan | Indikator keberhasilan |
| --- | --- | --- |
| T1 | Pelanggan dapat meracik parfum sendiri secara mandiri dan melihat harga secara langsung | Racikan bisa dibuat dari awal hingga masuk keranjang tanpa bantuan admin |
| T2 | Membantu pelanggan awam menemukan aroma yang cocok | Kuis & AI menghasilkan rekomendasi produk dan formula racikan |
| T3 | Menyederhanakan alur pesanan dan pembayaran | Pesanan, DP, pelunasan, dan status tercatat di satu sistem dan bisa dilacak |
| T4 | Memudahkan pemilik toko mengelola toko | Semua data utama dapat diubah dari halaman admin tanpa mengubah kode |
| T5 | Aplikasi aman dan siap dipakai di produksi | Harga dihitung ulang di server, data tidak terbuka publik, lolos CI (lint, typecheck, test, build) |

## 4. Pengguna (Persona)

| Persona | Deskripsi | Kebutuhan utama |
| --- | --- | --- |
| **Pengunjung / Calon pembeli** | Belum punya akun, melihat-lihat katalog | Melihat produk, harga, ulasan; mencoba kuis; memesan tanpa wajib daftar |
| **Pelanggan terdaftar** | Sudah punya akun (WhatsApp/username/email + password atau Google) | Menyimpan favorit & racikan, melihat riwayat pesanan, isi data pengiriman otomatis |
| **Admin / Pemilik toko** | Mengelola operasional toko | Memverifikasi pembayaran, mengubah status pesanan, mengelola katalog, bahan, harga, ongkir, rekening, ulasan, dan melihat laporan |

## 5. Ruang Lingkup

### 5.1 Termasuk (In Scope)

- Katalog parfum koleksi beserta detail produk, foto, notes aroma, varian ukuran, dan ulasan.
- Fitur racik parfum custom (manual dan dibantu AI), pratinjau botol 3D, serta paket sampel.
- Kuis aroma dengan rekomendasi produk dan saran racikan.
- Keranjang, checkout, perhitungan ongkir, pembayaran transfer (penuh/DP 50%), dan pesan otomatis ke WhatsApp admin.
- Lacak pesanan, unggah bukti transfer, invoice, dan ulasan pembeli.
- Akun pelanggan (daftar, masuk, Google login, profil, favorit, racikan tersimpan, riwayat pesanan).
- Halaman admin: pesanan, laporan, produk, ulasan, bahan & jenis parfum, harga, ongkir & rekening.
- Halaman informasi: Tentang, Kebijakan Privasi, Syarat & Ketentuan, Ketentuan Pemesanan.

### 5.2 Tidak Termasuk (Out of Scope)

- Payment gateway otomatis (Midtrans, Xendit, dll.) — pembayaran diverifikasi manual oleh admin.
- Integrasi API ekspedisi real-time (cek resi otomatis, tarif dari RajaOngkir) — tarif diatur admin per wilayah.
- Manajemen stok bahan baku dan multi-admin dengan hak akses berbeda.
- Aplikasi mobile native.
- COD untuk pesanan baru (dinonaktifkan atas permintaan pemilik toko; tampilan tetap mendukung pesanan COD lama).

## 6. Kebutuhan Fungsional

Prioritas: **P1** = wajib, **P2** = penting, **P3** = pelengkap.

### 6.1 Beranda & Katalog

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| F-01 | Beranda menampilkan hero, cara kerja, keunggulan Scentara, produk terlaris/baru, promosi, testimoni, dan FAQ | P1 |
| F-02 | Halaman koleksi menampilkan semua parfum, dengan pencarian (nama, keluarga aroma, notes) dan filter (Favorit, Terlaris, Baru, Unisex, Wanita, Pria) | P1 |
| F-03 | Detail produk menampilkan galeri foto, deskripsi, piramida notes (top/heart/base), jenis parfum, varian ukuran & harga, rating, dan ulasan | P1 |
| F-04 | Pelanggan dapat menandai produk sebagai favorit | P3 |

### 6.2 Racik Parfum Custom

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| F-10 | Pelanggan memilih cara meracik: **dari cerita** (AI) atau **pilih bahan sendiri** | P1 |
| F-11 | Mode cerita: pelanggan menulis suasana/kenangan, sistem membuat formula (bahan + persentase per lapisan). Jika AI tidak tersedia, dipakai formula lokal | P1 |
| F-12 | Mode bahan: memilih hingga 8 bahan dari lapisan top/heart/base dengan total komposisi maksimal 100%; tiap bahan diberi label kadar (Aksen, Sedang, Kuat, Dominan) | P1 |
| F-13 | Memilih jenis parfum (EDC, EDT, EDP, Extrait), ukuran botol (10/30/50/100 ml), bentuk botol (9 pilihan), dan label nama opsional | P1 |
| F-14 | Pratinjau botol 3D dengan warna cairan hasil campuran bahan | P2 |
| F-15 | Menampilkan gambaran hasil (profil karakter aroma: segar, bunga, manis, hangat, lembut) | P2 |
| F-16 | Fitur **Sesuaikan Formula**: menggeser racikan ke arah lebih manis, segar, floral, hangat, lembut, atau tahan lama | P2 |
| F-17 | **Paket sampel**: 3 varian × 2 ml seharga Rp35.000; nomor pesanan sampel dapat dipakai sebagai kode potongan saat memesan botol penuh (nomor WA harus sama dan sampel sudah dibayar) | P2 |
| F-18 | Rincian harga tampil langsung: bibit parfum, alkohol, jasa racik, tambahan botol, label nama | P1 |
| F-19 | Pelanggan terdaftar dapat menyimpan racikan ke akun | P3 |

### 6.3 Kuis Aroma

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| F-20 | Kuis 5 pertanyaan: untuk siapa, waktu pemakaian, suasana, aroma favorit (maks. 3), dan kekuatan aroma | P1 |
| F-21 | Hasil kuis berisi rekomendasi produk katalog yang paling cocok dan saran racikan custom | P1 |
| F-22 | Teks hasil dipersonalisasi oleh AI; jika AI gagal/tidak dikonfigurasi, dipakai hasil lokal | P2 |

### 6.4 Keranjang & Checkout

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| F-30 | Keranjang menampung parfum koleksi dan racikan custom, dapat mengubah jumlah dan menghapus item | P1 |
| F-31 | Form pesanan: nama, nomor WhatsApp, alamat, catatan, wilayah tujuan, ekspedisi (JNE, J&T, SiCepat), dan layanan (Hemat, Reguler, Ekspres) | P1 |
| F-32 | Ongkir dihitung dari berat paket (berat botol + kemasan, dibulatkan per kg dengan toleransi 0,3 kg) × tarif wilayah & layanan | P1 |
| F-33 | Seluruh harga, ongkir, dan tagihan **dihitung ulang di server**; harga dari browser tidak dipercaya | P1 |
| F-34 | Setelah pesanan dibuat, sistem menampilkan nomor pesanan, rekening tujuan, dan tautan pesan WhatsApp ke admin | P1 |
| F-35 | Pemesanan dapat dilakukan tanpa akun; jika masuk, pesanan terhubung ke akun | P2 |

### 6.5 Pembayaran

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| F-40 | Parfum koleksi dibayar **penuh**; racikan custom cukup **DP 50%** (bagian custom + ongkir/biaya), dibulatkan ke atas ke ratusan rupiah | P1 |
| F-41 | Pembeli mengunggah bukti transfer (JPG/PNG/WebP, maks. 2,5 MB) untuk DP dan pelunasan | P1 |
| F-42 | Status pembayaran: Menunggu DP → Verifikasi DP → DP diterima → Verifikasi pelunasan → Lunas | P1 |
| F-43 | Admin dapat menerima, menolak (dengan alasan), atau menandai lunas secara manual; bukti diterima otomatis mengonfirmasi pesanan | P1 |
| F-44 | Pesanan yang belum dibayar dalam **24 jam** otomatis dibatalkan | P1 |

### 6.6 Lacak Pesanan, Invoice & Ulasan

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| F-50 | Pelanggan melacak pesanan dengan nomor pesanan + nomor WhatsApp | P1 |
| F-51 | Linimasa status: Menunggu konfirmasi → Dikonfirmasi → Sedang diracik → Dikirim → Selesai (atau Dibatalkan) | P1 |
| F-52 | Invoice pesanan dapat dilihat dan dicetak | P2 |
| F-53 | Pembeli dapat menulis ulasan (rating 1–5 + teks) hanya untuk pesanan berstatus Selesai, satu kali per produk per pesanan; nama ditampilkan disingkat | P2 |

### 6.7 Akun Pelanggan

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| F-60 | Daftar dan masuk menggunakan nomor WhatsApp, username, atau email + password | P1 |
| F-61 | Masuk dengan akun Google | P2 |
| F-62 | Dasbor akun: profil & alamat, ganti password, favorit, racikan tersimpan, dan riwayat pesanan | P2 |
| F-63 | Ganti password mengeluarkan semua sesi lama | P2 |

### 6.8 Halaman Admin

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| F-70 | Login admin dengan username & password dari environment; di produksi login ditolak bila password belum diatur | P1 |
| F-71 | Tab **Pesanan**: daftar & statistik pesanan, detail transaksi, ubah status, verifikasi bukti bayar, catatan admin | P1 |
| F-72 | Tab **Laporan**: omzet, jumlah pesanan, grafik penjualan, produk terlaris per periode (hari ini, 7/30 hari, bulan ini, semua, rentang tanggal), ekspor CSV | P2 |
| F-73 | Tab **Produk**: tambah/ubah/hapus produk, varian, notes, label terlaris/baru, urutan, dan unggah foto | P1 |
| F-74 | Tab **Ulasan**: menampilkan/menyembunyikan dan menghapus ulasan | P2 |
| F-75 | Tab **Bahan**: kelola bahan racik (nama, lapisan, warna) dan jenis parfum (kadar, ketahanan, faktor harga) | P1 |
| F-76 | Tab **Harga, Ongkir & Rekening**: tarif racik (harga bibit/ml, alkohol/ml, jasa racik, label nama, harga minimal), tarif ongkir per wilayah & layanan, estimasi hari, dan rekening bank | P1 |

## 7. Aturan Bisnis Utama

### 7.1 Harga racikan custom (per botol)

```
ml bibit     = ukuran botol × kadar minyak jenis parfum
ml alkohol   = ukuran botol − ml bibit
harga        = (ml bibit × harga bibit/ml) + (ml alkohol × harga alkohol/ml)
             + jasa racik + tambahan bentuk botol + label nama (bila diisi)
```

Jika total di bawah harga minimal, kekurangannya ditambahkan ke jasa racik. Nilai awal (dapat diubah admin):
bibit Rp8.000/ml, alkohol Rp500/ml, jasa racik Rp70.000, label nama Rp15.000, harga minimal Rp80.000.

| Jenis | Kadar | Ketahanan |
| --- | --- | --- |
| Eau de Cologne (EDC) | 5–8% | 2–3 jam |
| Eau de Toilette (EDT) | 10–15% | 3–5 jam |
| Eau de Parfum (EDP) | 15–20% | 5–8 jam |
| Extrait de Parfum | 20–30% | 8–12 jam |

### 7.2 Tagihan

- Tanpa racikan custom → seluruh total dibayar di muka.
- Ada racikan custom → bayar awal = subtotal katalog + 50% × (subtotal custom + ongkir + biaya − potongan).
- Sisa dibayar sebelum pesanan dikirim.

### 7.3 Siklus pesanan

```
Menunggu konfirmasi ──(bukti diterima)──> Dikonfirmasi ──> Sedang diracik ──> Dikirim ──> Selesai
        │
        └──(tidak dibayar 24 jam / dibatalkan admin)──> Dibatalkan
```

## 8. Kebutuhan Non-Fungsional

| ID | Kategori | Kebutuhan |
| --- | --- | --- |
| NF-01 | Keamanan | Semua tabel Supabase memakai Row Level Security tanpa policy; akses data hanya lewat API Next.js dengan service role key di server |
| NF-02 | Keamanan | Password di-hash dengan scrypt; sesi disimpan di cookie httpOnly yang ditandatangani (`SESSION_SECRET`) |
| NF-03 | Keamanan | Pembatasan percobaan gagal: login admin (5), login pelanggan (8), lacak pesanan (20); IP klien dibaca dengan benar di balik proxy |
| NF-04 | Keamanan | Bukti transfer disimpan di bucket privat dan hanya dapat dibuka admin; header keamanan termasuk HSTS |
| NF-05 | Keandalan | Fitur AI memiliki fallback lokal sehingga toko tetap berjalan tanpa API key atau saat AI gagal |
| NF-06 | Portabilitas | Tanpa konfigurasi Supabase, data disimpan sebagai file JSON di folder `data/` untuk uji coba lokal |
| NF-07 | Usability | Tampilan responsif (mobile-first) dengan navigasi bawah di ponsel; seluruh antarmuka berbahasa Indonesia |
| NF-08 | Kinerja | Foto produk dikompresi dan dilayani dari Supabase Storage; batas ukuran unggahan 2,5 MB |
| NF-09 | Kualitas | CI GitHub Actions menjalankan lint (ESLint), typecheck (TypeScript), unit test (Vitest), dan build di setiap push/PR |
| NF-10 | Deployment | Dapat di-deploy ke Vercel dengan konfigurasi melalui environment variables |

## 9. Arsitektur Singkat

```
Browser (React 19, Tailwind, Three.js)
   │  fetch /api/...
   ▼
Next.js 16 App Router (Route Handlers, server-only)
   ├─ lib/server : database, sesi, AI, file, validasi
   ├─ lib/shared : harga, ongkir, pembayaran, kuis (dipakai server & browser)
   ▼
Supabase PostgreSQL + Storage          Claude API / Gemini API (opsional)
```

**Tabel database:** `users`, `products`, `orders`, `reviews`, `ingredients`, `concentrations`, `settings`.
**Bucket storage:** `foto-produk` (publik), `bukti-bayar` (privat).

## 10. Integrasi Eksternal

| Layanan | Kegunaan | Wajib |
| --- | --- | --- |
| Supabase | Database dan penyimpanan file | Ya (produksi) |
| WhatsApp (tautan wa.me) | Mengirim ringkasan pesanan ke admin | Ya |
| Google OAuth | Login pelanggan dengan Google | Tidak |
| Claude API / Gemini API | Formula dari cerita dan teks hasil kuis | Tidak |
| Vercel | Hosting | Disarankan |

## 11. Asumsi & Batasan

- Tarif ongkir adalah perkiraan per wilayah yang diatur admin, bukan tarif real-time ekspedisi.
- Verifikasi pembayaran dilakukan manual oleh satu akun admin.
- Nomor rekening dan tarif bawaan hanya contoh dan harus diganti sebelum toko beroperasi.
- Kebijakan Privasi dan Syarat & Ketentuan masih berupa draf yang perlu disesuaikan pemilik toko.

## 12. Pengembangan Selanjutnya

1. Integrasi payment gateway untuk verifikasi pembayaran otomatis.
2. Integrasi API ongkir dan pelacakan resi ekspedisi.
3. Notifikasi otomatis (WhatsApp/email) saat status pesanan berubah.
4. Manajemen stok bahan baku dan peringatan stok menipis.
5. Kode promo/voucher umum dan program loyalitas.
6. Multi-admin dengan peran dan hak akses berbeda.
