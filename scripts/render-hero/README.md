# Render gambar hero beranda

`public/img/hero.webp` / `hero.jpg` dibuat dari adegan 3D di `index.html` (botol kaca bergaris dengan tutup mutiara dibuat khusus di file ini,
bunga mawar, daun, dan kelopak dibuat secara prosedural, jadi tanpa foto berlisensi).

Cara render ulang: sajikan folder ini bersama `public/bottle3d.js` dan `node_modules/three` (folder `three`),
buka `index.html?w=1200&h=1200&nama=Bloom&bg=%23f1e9fa`, lalu simpan `window.HASIL` (data URL PNG).
Parameter: `bentuk` (id bentuk botol), `tutup` (warna tutup), `nama` (teks label), `bg`, `w`, `h`.

Ingin pakai foto asli? Ganti saja `public/img/hero.webp` dan `hero.jpg` (persegi, sekitar 960x960 px).

## Botol yang bisa diwarnai (beranda)

Beranda memakai `public/img/hero-netral.webp/.jpg` (cairan putih) dan `public/img/hero-cairan.png` (masker area cairan).
Warna aroma yang dipilih pembeli dikalikan (`mix-blend-mode: multiply`) di atas cairan putih, hanya di dalam masker.

Cara membuat ulang (render 2200x2200, lalu potong `(60,180,2140,2200)` dan perkecil ke 1000x971):
1. Cairan putih: `index.html?w=2200&h=2200&nama=Bloom&bg=%23f1e9fa&cair=%23f2f0f2&emis=%23ffffff&ei=0.18` → `hero-netral`.
2. Cairan hitam: parameter sama dengan `cair=%23000000&emis=%23000000&ei=0`.
3. Masker = selisih kecerahan gambar 1 dan 2 (dinormalkan), disimpan sebagai kanal alfa `hero-cairan.png`.

### Versi realistis (2026-12-01)
`realis.html` menggantikan adegan bunga: studio foto dengan softbox, embun di kaca, bayangan kontak dan pantulan tipis.
Parameter sama dengan langkah di atas, tetapi potongannya `(285,250,1915,1833)` lalu perkecil ke 1000x971.

### Botol di atas air (dipakai sekarang)
`air.html`: botol di permukaan air beriak, percikan, bunga mengapung. Potongan dan ukuran sama dengan `realis.html`.
Tambahkan `kosong=1` untuk botol tanpa cairan → `hero-kosong.webp/.jpg` (tampil sebelum warna dipilih, lalu dibuka dari bawah ke atas).
