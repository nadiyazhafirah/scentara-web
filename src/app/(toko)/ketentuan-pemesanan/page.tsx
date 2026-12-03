// Ketentuan pemesanan: cara memesan, pembayaran, lama pengerjaan, dan info pengiriman (tarif & estimasi dari pengaturan toko).
import type { Metadata } from "next";
import Link from "next/link";
import { HalamanTeks } from "@/components/kebijakan/HalamanTeks";
import { HARI_RACIK } from "@/lib/shared/info-toko";
import { rupiah } from "@/lib/shared/format";
import { PERSEN_DP } from "@/lib/shared/pembayaran";
import { tautanWa } from "@/lib/shared/pesan-wa";
import { ambilOpsi } from "@/lib/server/opsi-toko";

export const metadata: Metadata = { title: "Ketentuan Pemesanan" };
export const dynamic = "force-dynamic";

const kartu = "rounded-2xl bg-panel px-4 py-3.5";

export default async function KetentuanPemesanan() {
  const opsi = await ambilOpsi();
  const { wilayah, kurir } = opsi.tarif;
  const reguler = kurir.find((k) => k.id === "reguler") ?? kurir[0];
  const wa = <a href={tautanWa(opsi.waAdmin, "Halo Scentara, saya mau bertanya tentang pemesanan.")} target="_blank" rel="noopener">WhatsApp admin</a>;
  return (
    <HalamanTeks
      judul="Ketentuan Pemesanan"
      diperbarui="3 Desember 2026"
      pengantar={
        <>
          <p className="mt-0">Ringkasan cara memesan, membayar, lama pengerjaan, dan pengiriman di Scentara. Aturan lengkapnya ada di <Link href="/syarat-ketentuan">Syarat & Ketentuan</Link>.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className={kartu}><small className="block text-redup">Racikan custom</small><b className="text-lg">±{HARI_RACIK} hari</b><small className="block text-redup">pengerjaan setelah DP diterima</small></div>
            <div className={kartu}><small className="block text-redup">Pembayaran</small><b className="text-lg">DP {PERSEN_DP}%</b><small className="block text-redup">custom · koleksi bayar penuh</small></div>
            <div className={kartu}><small className="block text-redup">Dikirim dari</small><b className="text-lg">{opsi.asalKirim.split(",")[0]}</b><small className="block text-redup">{opsi.ekspedisi.map((e) => e.nama).join(", ")}</small></div>
          </div>
        </>
      }
      bagian={[
        {
          judul: "Cara memesan",
          isi: (
            <ul>
              <li>Pilih parfum di <Link href="/koleksi">Koleksi</Link>, atau racik sendiri di halaman <Link href="/racik">Racik</Link>.</li>
              <li>Isi data penerima, pilih wilayah tujuan, ekspedisi, dan layanan pengiriman. Ongkir langsung dihitung.</li>
              <li>Tekan <b>Buat pesanan</b>. Rincian pesanan, rekening tujuan, dan batas waktu pembayaran langsung tampil.</li>
              <li>Pantau status pesananmu di menu <Link href="/pesanan">Pesanan saya</Link> (perlu masuk ke akun).</li>
            </ul>
          ),
        },
        {
          judul: "Pembayaran",
          isi: (
            <ul>
              <li><b>Parfum koleksi</b> dibayar penuh, termasuk ongkir.</li>
              <li><b>Racikan custom</b> cukup DP {PERSEN_DP}% lebih dulu. Sisanya dilunasi sebelum pesanan dikirim.</li>
              <li>Pembayaran lewat transfer bank ke rekening yang tertera di rincian pesanan, lalu upload foto bukti transfernya.</li>
              <li>Bayar paling lambat <b>24 jam</b> setelah pesanan dibuat. Pesanan yang belum dibayar sampai batas itu <b>batal otomatis</b>.</li>
              <li>Status pesanan berubah menjadi <b>Dibayar</b> setelah admin mengonfirmasi bukti transfer.</li>
            </ul>
          ),
        },
        {
          judul: "Lama pengerjaan",
          isi: (
            <>
              <ul>
                <li><b>Racikan custom: estimasi ±{HARI_RACIK} hari</b> sejak DP dikonfirmasi. Waktu ini dipakai untuk meracik, mendiamkan parfum agar aromanya menyatu, lalu memasang botol dan label namamu.</li>
                <li><b>Parfum koleksi</b> sudah siap, jadi langsung dikemas setelah pembayaran dikonfirmasi.</li>
                <li>Lama pengerjaan belum termasuk waktu pengiriman. Pada musim ramai atau hari libur, pengerjaan bisa sedikit lebih lama. Kami kabari bila ada perubahan.</li>
              </ul>
              <p>Contoh: DP dikonfirmasi hari Senin, parfum custom siap dikirim sekitar Senin berikutnya, lalu tiba sesuai estimasi ekspedisi.</p>
            </>
          ),
        },
        {
          judul: "Info pengiriman",
          isi: (
            <>
              <ul>
                <li>Semua pesanan dikirim dari <b>{opsi.asalKirim}</b> lewat {opsi.ekspedisi.map((e) => e.nama).join(", ")}.</li>
                <li>Layanan: {kurir.map((k) => k.nama).join(", ")}. Ongkir dihitung dari wilayah tujuan, layanan, dan berat paket (dibulatkan ke atas per kg, minimal 1 kg).</li>
                <li>Paket dikemas dengan kotak dan bubble wrap agar aman di perjalanan.</li>
                <li>Status pesanan berubah menjadi <b>Dikirim</b> di Pesanan saya setelah paket diserahkan ke ekspedisi.</li>
              </ul>
              <p className="mb-2 font-medium">Perkiraan ongkir {reguler?.nama} per kg dan lama kirim:</p>
              <div className="overflow-x-auto rounded-2xl border border-garis">
                <table className="w-full min-w-[420px] border-collapse text-sm">
                  <thead className="bg-panel text-left">
                    <tr><th className="px-3 py-2 font-medium">Wilayah tujuan</th><th className="px-3 py-2 font-medium">Ongkir / kg</th><th className="px-3 py-2 font-medium">Estimasi</th></tr>
                  </thead>
                  <tbody>
                    {wilayah.map((w, i) => (
                      <tr key={w.id} className="border-t border-garis">
                        <td className="px-3 py-2">{w.nama}</td>
                        <td className="px-3 py-2 tabular-nums">{reguler?.tarif[i] ? rupiah(reguler.tarif[i]) : "-"}</td>
                        <td className="px-3 py-2">{reguler?.estimasi[i] ? `${reguler.estimasi[i]} hari` : "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="hint">Estimasi kirim dihitung sejak paket diserahkan ke ekspedisi. Ongkir pastinya tampil saat checkout.</p>
            </>
          ),
        },
        {
          judul: "Perubahan & pembatalan",
          isi: (
            <ul>
              <li>Ingin mengubah alamat atau isi pesanan? Hubungi {wa} sebelum pesanan mulai diracik atau dikemas.</li>
              <li>Racikan custom yang sudah mulai diracik tidak dapat dibatalkan, karena dibuat khusus untukmu.</li>
              <li>Botol pecah atau bocor saat diterima: kirim video unboxing dan foto paket paling lambat 2×24 jam setelah paket diterima.</li>
            </ul>
          ),
        },
      ]}
    />
  );
}
