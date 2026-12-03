# Scentara

Web toko parfum custom: katalog, racik parfum dengan bantuan AI, kuis aroma, keranjang + pesan via WhatsApp,
lacak pesanan dengan DP 50%, akun pelanggan, ulasan pembeli, dan halaman admin.

Teknologi: **Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Supabase (PostgreSQL + Storage) · Three.js**

---

## 1. Menjalankan di laptop

Butuh **Node.js 20.9 atau lebih baru**.

```bash
npm install
cp .env.example .env.local     # lalu isi (lihat langkah 2)
npm run dev                    # buka http://localhost:3000
```

> **Tanpa Supabase pun bisa dicoba.** Kalau `NEXT_PUBLIC_SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` dikosongkan,
> data disimpan sebagai file JSON di folder `data/` dan foto di `data/berkas/`. Cara ini hanya untuk uji coba di laptop,
> karena hosting seperti Vercel tidak menyimpan file secara permanen.

## 2. Menyiapkan Supabase

1. Buat akun dan project baru di [supabase.com](https://supabase.com) (pilih region Singapore supaya cepat dari Indonesia).
2. Buka **SQL Editor → New query**, tempel seluruh isi `supabase/schema.sql`, lalu tekan **Run**.
   Ini membuat tabel `users`, `products`, `orders`, `reviews`, `ingredients`, `concentrations`,
   `settings` (tarif ongkir & rekening dari admin) dan dua bucket Storage: `foto-produk` (publik) dan `bukti-bayar` (privat).
3. Buka **Project Settings → API**, salin ke `.env.local`:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (**rahasia**, jangan dibagikan atau diberi awalan `NEXT_PUBLIC_`)
4. Isi juga `SESSION_SECRET` (teks acak panjang, mis. hasil `openssl rand -hex 32`), `ADMIN_USERNAME`, `ADMIN_PASSWORD`,
   dan `ADMIN_WHATSAPP`.
5. Isi data awal (katalog, bahan racik, jenis parfum):

   ```bash
   npm run db:isi
   ```

   Hanya mengisi tabel yang masih kosong, jadi aman dijalankan ulang.

Semua tabel memakai Row Level Security tanpa policy: browser tidak bisa membaca database langsung.
Semua akses lewat API Next.js di server dengan service role key.

## 3. Isi file `.env.local`

| Nama | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Ya (produksi) | URL project Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Ya (produksi) | Kunci service role, hanya dipakai server |
| `SESSION_SECRET` | Disarankan | Kunci tanda tangan cookie login |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Ya | Login halaman `/admin`. Di produksi, login admin ditolak bila password belum diisi |
| `ADMIN_WHATSAPP` | Ya | Nomor WA tujuan pesan pesanan |
| `ASAL_KIRIM` | Tidak | Kota asal pengiriman yang ditampilkan |
| `ANTHROPIC_API_KEY` | Tidak | Untuk racikan & kuis dengan AI. Tanpa ini, dipakai formula lokal |
| `CLAUDE_MODEL` | Tidak | Model AI yang dipakai |
| `GEMINI_API_KEY` | Tidak | Alternatif Claude: API key Gemini dari Google AI Studio |
| `GEMINI_MODEL` | Tidak | Model Gemini (bawaan `gemini-2.5-flash`) |
| `AI_PROVIDER` | Tidak | `claude` atau `gemini`. Kosong = otomatis (Claude dulu bila key-nya ada) |

## 4. Deploy ke Vercel

1. Upload folder project ke GitHub.
2. Di [vercel.com](https://vercel.com) pilih **Add New → Project**, pilih repository tersebut.
3. Di **Environment Variables**, masukkan semua isi `.env.local`.
4. Tekan **Deploy**.

## 5. Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Mode pengembangan |
| `npm run build` lalu `npm start` | Build & jalankan versi produksi |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm run db:isi` | Isi data awal ke Supabase |

## 6. Struktur folder

```
src/
├─ app/                         Halaman & API (App Router)
│  ├─ (toko)/                   Halaman toko (header, navigasi bawah, footer)
│  │  ├─ page.tsx               Beranda + katalog
│  │  ├─ produk/[id]/           Detail produk
│  │  ├─ racik/                 Racik parfum sendiri
│  │  ├─ kuis/                  Kuis aroma
│  │  ├─ keranjang/             Keranjang & checkout
│  │  ├─ lacak/                 Lacak pesanan, upload bukti bayar, tulis ulasan
│  │  ├─ akun/                  Masuk/daftar & dasbor pelanggan
│  │  └─ kebijakan-privasi/, syarat-ketentuan/
│  ├─ admin/                    Halaman admin (pesanan, produk, ulasan, bahan)
│  └─ api/                      Route handler (REST API)
│     ├─ products, options, ongkir, price, kuis, ai/formula
│     ├─ orders, orders/lacak, orders/bukti, ulasan
│     ├─ akun/...               Akun pelanggan
│     └─ admin/...              Khusus admin (wajib login)
├─ components/                  Komponen React per halaman
│  ├─ umum/                     Dipakai di banyak halaman (botol 3D, kartu produk, ikon, ...)
│  ├─ tata-letak/               Header, navigasi bawah, toast
│  ├─ beranda/ produk/ racik/ kuis/ keranjang/ lacak/ akun/ admin/
└─ lib/
   ├─ shared/                   Dipakai server & browser (tipe data, harga, ongkir, pembayaran, format)
   ├─ server/                   Khusus server (database, sesi login, AI, penyimpanan file)
   └─ client/                   Khusus browser (keranjang, favorit, botol 3D, panggil API)
supabase/schema.sql             Skema database
scripts/isi-data-awal.ts        Pengisi data awal
data/products.json              Katalog awal
```

## 7. Catatan

- **Harga & ongkir** dihitung di browser untuk tampilan, lalu **dihitung ulang di server** saat pesanan dibuat.
- **Pembayaran**: DP 50% via transfer → admin cek bukti → pesanan dikonfirmasi → pelunasan (transfer) atau sisa dibayar ke kurir (COD).
- **Nomor rekening & tarif ongkir** diatur di halaman Admin → tab **Ongkir & Rekening** (wilayah, tarif per kg, estimasi hari, COD, rekening). Nilai awalnya hanya contoh/perkiraan, jadi ganti dengan data toko sebelum berjualan.
- **Kebijakan Privasi** (`/kebijakan-privasi`) dan **Syarat & Ketentuan** (`/syarat-ketentuan`) adalah draf. Baca dan sesuaikan dengan aturan tokomu.
- Login pelanggan memakai nomor WhatsApp + password (hash scrypt). Sesi disimpan di cookie httpOnly bertanda tangan.
