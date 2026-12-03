# Mengaktifkan "Masuk dengan Google"

Tombol Google baru muncul setelah `GOOGLE_CLIENT_ID` diisi. Selama kosong, tombolnya disembunyikan dan login biasa tetap berjalan: username, email, atau nomor WhatsApp, ditambah kata sandi.

## 1. Buat OAuth Client ID (gratis, sekali saja)

1. Buka https://console.cloud.google.com/ dan masuk dengan akun Google toko.
2. Di bagian atas, pilih **Select a project → New project**. Beri nama, misalnya `Scentara`, lalu klik **Create**.
3. Buka menu **APIs & Services → OAuth consent screen**.
   - Klik **Get started**, atau pilih *User type* **External**.
   - Isi **App name** (`Scentara`), **User support email**, dan **Developer contact email**. Bagian lain boleh dibiarkan.
   - Simpan. Di bagian *Audience* atau *Publishing status*, klik **Publish app** supaya semua orang bisa masuk, bukan hanya akun penguji.
4. Buka menu **APIs & Services → Credentials → Create credentials → OAuth client ID**.
   - **Application type**: **Web application**
   - **Name**: `Scentara Web`
   - **Authorized JavaScript origins**: tambahkan semua alamat yang dipakai.
     - `http://localhost:3000` (saat dicoba di komputer)
     - `http://localhost`
     - alamat web aslinya nanti, misalnya `https://scentara.vercel.app` atau domain toko
   - **Authorized redirect URIs**: boleh dikosongkan, karena tidak dipakai.
5. Klik **Create**. Salin **Client ID**, yang bentuknya seperti `1234567890-abc...apps.googleusercontent.com`.
   - *Client secret* **tidak** diperlukan.

## 2. Isi di `.env.local`

```
GOOGLE_CLIENT_ID=1234567890-abc...apps.googleusercontent.com
```

Setelah itu, jalankan ulang server dengan `npm run dev`. Kalau pakai mode produksi: `npm run build` lalu `npm start`. Saat deploy, misalnya ke Vercel, isi variabel yang sama di pengaturan *Environment Variables*.

### Masuk Admin dengan email atau Google

Tambahkan juga email admin (boleh lebih dari satu, pisahkan dengan koma):

```
ADMIN_EMAIL=emailtoko@gmail.com
```

Dengan ini, halaman Admin bisa dimasuki dengan email tersebut + `ADMIN_PASSWORD`, atau dengan tombol Google memakai akun Google beremail sama. Akun Google lain akan ditolak.

## 3. Database (hanya untuk project Supabase yang sudah ada)

Buka Supabase → **SQL Editor**, lalu jalankan isi file `supabase/tambah-login-username-email-google.sql` satu kali. File ini menambahkan kolom username, email, dan google_id.

Project Supabase yang baru cukup memakai `supabase/schema.sql`.

## Cara kerjanya

- Pembeli menekan **Masuk dengan Google** dan memilih akunnya. Server memeriksa token dari Google (tanda tangan, Client ID, masa berlaku, dan email terverifikasi).
- Kalau email Google itu sudah terdaftar di toko, akunnya otomatis dihubungkan. Kalau belum, akun baru dibuat.
- Akun Google baru diminta mengisi **nomor WhatsApp** satu kali. Kalau dilewati, nomor diambil dari pesanan pertamanya.
- Akun Google bisa membuat kata sandi di halaman **Akun → Data diri**, supaya juga bisa masuk tanpa Google.
