// Syarat & ketentuan belanja di Scentara. Sesuaikan dengan kebijakan toko sebelum dipakai.
import type { Metadata } from "next";
import Link from "next/link";
import { HalamanTeks } from "@/components/kebijakan/HalamanTeks";
import { PERSEN_DP } from "@/lib/shared/pembayaran";
import { tautanWa } from "@/lib/shared/pesan-wa";
import { env } from "@/lib/server/env";

export const metadata: Metadata = { title: "Syarat & Ketentuan" };

export default function SyaratKetentuan() {
  const wa = <a href={tautanWa(env.waAdmin, "Halo Scentara, saya mau bertanya.")} target="_blank" rel="noopener">WhatsApp admin</a>;
  return (
    <HalamanTeks
      judul="Syarat & Ketentuan"
      diperbarui="30 November 2026"
      pengantar={<p>Dengan membuat pesanan di Scentara, kamu dianggap telah membaca dan menyetujui syarat berikut. Kalau ada yang kurang jelas, tanyakan dulu lewat {wa} sebelum membayar.</p>}
      bagian={[
        {
          judul: "Pesanan",
          isi: (
            <ul>
              <li>Pesanan tercatat setelah kamu menekan <b>Buat pesanan</b> dan mendapat nomor pesanan.</li>
              <li>Pastikan nama, nomor WhatsApp, dan alamat sudah benar. Kesalahan data dari pembeli dapat membuat paket terlambat atau gagal dikirim.</li>
              <li>Harga yang berlaku adalah harga yang dihitung sistem saat pesanan dibuat.</li>
            </ul>
          ),
        },
        {
          judul: "Pembayaran",
          isi: (
            <ul>
              <li><b>Parfum koleksi (siap pakai)</b> dibayar penuh melalui transfer ke rekening yang tertera di halaman pembayaran. Pesanan diproses setelah pembayaran diperiksa admin.</li>
              <li><b>Racikan custom</b> cukup dibayar dengan <b>DP {PERSEN_DP}%</b> lebih dulu. Pesanan mulai diracik setelah DP diperiksa admin. Bila satu pesanan berisi keduanya, bagian koleksi dibayar penuh dan bagian custom DP {PERSEN_DP}%.</li>
              <li>Sisa pembayaran racikan custom dilunasi lewat transfer sebelum pesanan dikirim.</li>
              <li>Unggah bukti transfer di menu <Link href="/pesanan">Pesanan saya</Link> (atau halaman lacak pesanan). Bukti yang tidak sesuai dapat ditolak, dan kamu akan diminta mengunggah ulang.</li>
              <li>Pesanan yang belum dibayar (penuh atau DP) dalam waktu 24 jam dibatalkan otomatis.</li>
            </ul>
          ),
        },
        {
          judul: "Parfum racikan custom",
          isi: (
            <ul>
              <li>Formula dari AI atau formula otomatis adalah resep awal. Peracik dapat menyesuaikan sedikit takaran agar aromanya seimbang dan aman dipakai.</li>
              <li>Aroma setiap orang bisa terasa berbeda di kulit. Warna cairan pada gambar 3D hanya ilustrasi.</li>
              <li>Karena dibuat khusus, racikan custom yang sudah mulai diracik <b>tidak dapat dibatalkan</b>. DP tidak dikembalikan, kecuali kesalahan ada di pihak kami.</li>
              <li>Nama pada label dicetak persis seperti yang kamu tulis. Periksa ejaannya sebelum memesan.</li>
            </ul>
          ),
        },
        {
          judul: "Pengiriman",
          isi: (
            <ul>
              <li>Ongkos kirim dihitung saat checkout dari wilayah tujuan, layanan pengiriman, dan berat paket, lalu dibayar bersama pembayaranmu.</li>
              <li>Estimasi waktu kirim mengikuti ekspedisi dan dapat berbeda tergantung jasa pengiriman.</li>
              <li>Waktu peracikan dihitung terpisah dari waktu pengiriman.</li>
              <li>Risiko keterlambatan dari pihak jasa pengiriman berada di luar kendali kami, tetapi kami akan membantu melacak paketmu.</li>
            </ul>
          ),
        },
        {
          judul: "Pembatalan, kerusakan, dan pengembalian",
          isi: (
            <ul>
              <li>Pesanan dari katalog dapat dibatalkan sebelum statusnya <b>Sedang diracik</b>.</li>
              <li>Bila botol pecah atau bocor saat diterima, kirim video unboxing dan foto paket lewat WhatsApp paling lambat 2×24 jam setelah paket diterima. Kami akan mengganti produk atau mengembalikan dana sesuai hasil pemeriksaan.</li>
              <li>Pengembalian karena tidak cocok dengan aromanya tidak dapat diterima. Gunakan <Link href="/kuis">Kuis Aroma</Link> atau tanyakan admin sebelum memesan.</li>
            </ul>
          ),
        },
        {
          judul: "Ulasan",
          isi: <p>Ulasan hanya bisa ditulis oleh pembeli dengan pesanan yang sudah Selesai. Ulasan yang mengandung kata kasar, iklan, atau data pribadi dapat disembunyikan oleh admin.</p>,
        },
        {
          judul: "Akun",
          isi: <p>Kamu bertanggung jawab menjaga kerahasiaan password akunmu. Segera ganti password di halaman Akun bila kamu curiga ada orang lain yang memakainya.</p>,
        },
        {
          judul: "Penggunaan produk",
          isi: <p>Parfum hanya untuk pemakaian luar. Hindari kontak dengan mata dan kulit yang luka. Lakukan uji tempel di kulit lebih dulu bila kamu punya kulit sensitif atau alergi bahan tertentu.</p>,
        },
        {
          judul: "Perubahan syarat",
          isi: <p>Syarat ini dapat diperbarui sewaktu-waktu. Pesanan yang sudah dibuat mengikuti syarat yang berlaku saat pesanan itu dibuat. Data pribadi diatur dalam <Link href="/kebijakan-privasi">Kebijakan Privasi</Link>.</p>,
        },
      ]}
    />
  );
}
