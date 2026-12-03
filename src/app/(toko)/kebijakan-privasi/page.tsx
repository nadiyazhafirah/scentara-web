// Kebijakan privasi: data apa yang dikumpulkan, untuk apa, dan hak pembeli.
// Sesuaikan isinya dengan kondisi toko sebelum dipakai (lihat juga UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi).
import type { Metadata } from "next";
import Link from "next/link";
import { HalamanTeks } from "@/components/kebijakan/HalamanTeks";
import { tautanWa } from "@/lib/shared/pesan-wa";
import { env } from "@/lib/server/env";

export const metadata: Metadata = { title: "Kebijakan Privasi" };

export default function KebijakanPrivasi() {
  const wa = <a href={tautanWa(env.waAdmin, "Halo Scentara, saya ingin bertanya tentang data pribadi saya.")} target="_blank" rel="noopener">WhatsApp admin</a>;
  return (
    <HalamanTeks
      judul="Kebijakan Privasi"
      diperbarui="30 November 2026"
      pengantar={<p>Kebijakan ini menjelaskan data apa saja yang dikumpulkan Scentara saat kamu berbelanja, meracik parfum, atau membuat akun, untuk apa data itu dipakai, dan bagaimana kamu bisa meminta data tersebut diubah atau dihapus.</p>}
      bagian={[
        {
          judul: "Data yang kami kumpulkan",
          isi: (
            <ul>
              <li><b>Data pesanan:</b> nama, nomor WhatsApp, alamat pengiriman, catatan pesanan, isi keranjang, dan pilihan pengiriman serta pembayaran.</li>
              <li><b>Bukti pembayaran:</b> foto bukti transfer DP atau pelunasan yang kamu unggah di halaman Lacak Pesanan.</li>
              <li><b>Data akun</b> (bila kamu mendaftar): nama, nomor WhatsApp, alamat utama, parfum favorit, dan racikan yang kamu simpan. Password disimpan dalam bentuk acak (hash) sehingga tidak bisa dibaca, termasuk oleh admin.</li>
              <li><b>Cerita racikan:</b> teks suasana atau kenangan yang kamu tulis di halaman Racik dan jawaban Kuis Aroma.</li>
              <li><b>Ulasan:</b> rating dan teks ulasan, ditampilkan dengan nama yang disingkat.</li>
            </ul>
          ),
        },
        {
          judul: "Untuk apa data dipakai",
          isi: (
            <ul>
              <li>Memproses, meracik, mengirim, dan melacak pesananmu.</li>
              <li>Memeriksa pembayaran DP dan pelunasan.</li>
              <li>Menghubungimu lewat WhatsApp tentang pesanan.</li>
              <li>Menyusun formula racikan dan rekomendasi parfum.</li>
              <li>Menampilkan ulasan pembeli di halaman produk.</li>
            </ul>
          ),
        },
        {
          judul: "Pihak lain yang menerima data",
          isi: (
            <>
              <p>Kami tidak menjual data pribadimu. Data hanya dibagikan seperlunya kepada:</p>
              <ul>
                <li><b>Jasa pengiriman</b>: nama, nomor telepon, dan alamat untuk mengantar paket.</li>
                <li><b>Penyedia server dan database</b> tempat data toko disimpan.</li>
                <li><b>Penyedia layanan AI</b>: bila fitur AI aktif, cerita racikan dan jawaban kuis dikirim untuk diolah menjadi formula. Jangan menulis data pribadi seperti nomor telepon atau alamat di kolom cerita.</li>
              </ul>
            </>
          ),
        },
        {
          judul: "Cookie dan penyimpanan di browser",
          isi: (
            <ul>
              <li>Cookie login dipakai agar kamu tetap masuk ke akun. Cookie ini tidak dipakai untuk iklan.</li>
              <li>Keranjang, favorit, dan nomor pesanan terakhir disimpan di browser perangkatmu (localStorage). Menghapus data browser akan menghapusnya dari perangkat itu.</li>
            </ul>
          ),
        },
        {
          judul: "Berapa lama data disimpan",
          isi: <p>Data pesanan dan bukti pembayaran disimpan selama diperlukan untuk pencatatan transaksi toko. Data akun disimpan sampai kamu meminta akunmu dihapus.</p>,
        },
        {
          judul: "Hakmu",
          isi: (
            <>
              <p>Kamu dapat meminta salinan, perbaikan, atau penghapusan data pribadimu. Sebagian data bisa kamu ubah sendiri di halaman <Link href="/akun">Akun</Link>. Untuk permintaan lain, hubungi kami lewat {wa}.</p>
            </>
          ),
        },
        {
          judul: "Keamanan",
          isi: <p>Database hanya bisa diakses oleh server toko. Bukti pembayaran hanya dapat dilihat admin, dan halaman admin dilindungi password. Meski begitu, tidak ada sistem yang sepenuhnya bebas risiko, jadi jaga kerahasiaan password akunmu.</p>,
        },
        {
          judul: "Perubahan kebijakan",
          isi: <p>Kebijakan ini dapat diperbarui sewaktu-waktu. Tanggal pembaruan terakhir tercantum di bagian atas halaman ini.</p>,
        },
      ]}
    />
  );
}
