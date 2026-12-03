// Pertanyaan yang sering ditanyakan. Jawaban ongkir, ketahanan, dan pembayaran diambil dari pengaturan toko.
import Link from "next/link";
import { LAMA_RACIK } from "@/lib/shared/info-toko";
import { tautanWa } from "@/lib/shared/pesan-wa";
import type { Opsi } from "@/lib/shared/types";

export function Faq({ opsi }: { opsi: Opsi }) {
  const wa = tautanWa(opsi.waAdmin, "Halo Scentara, saya mau bertanya.");
  const daftar: { t: string; j: React.ReactNode }[] = [
    { t: "Bagaimana cara memesan parfum custom?",
      j: <>Buka halaman <Link href="/racik">Racik</Link>, ceritakan suasananya atau pilih bahan sendiri, lalu pilih botol dan nama label. Setelah checkout, rincian pesanan dan cara bayar langsung tampil di web.</> },
    { t: "Bagaimana cara pembayarannya?",
      j: <>Parfum koleksi dibayar penuh lewat transfer bank saat memesan. Racikan custom cukup DP {opsi.persenDp}% dulu, lalu dilunasi sebelum dikirim.</> },
    { t: "Berapa lama parfum custom dibuat?",
      j: LAMA_RACIK ? <>Perkiraannya {LAMA_RACIK} setelah DP diterima, belum termasuk pengiriman.</> : <>Perkiraan waktu peracikan dikonfirmasi admin lewat WhatsApp setelah DP diterima. Parfum koleksi sudah siap, jadi langsung dikemas setelah pembayaran diterima.</> },
    { t: "Berapa ongkos kirimnya?",
      j: <>Pesanan dikirim dari {opsi.asalKirim} lewat ekspedisi pilihanmu ({opsi.ekspedisi.map((e) => e.nama).join(", ")}). Ongkir dihitung otomatis saat checkout dari wilayah tujuan, layanan, dan berat paket.</> },
    { t: "Berapa lama aromanya bertahan?",
      j: <>Tergantung jenisnya: {opsi.concentrations.map((c) => `${c.nama} sekitar ${c.ketahanan}`).join(", ")}. Hasil di kulit tiap orang bisa berbeda.</> },
    { t: "Bagaimana cara melacak pesanan?",
      j: <>Masuk ke akunmu, lalu buka menu <Link href="/pesanan">Pesanan saya</Link>. Status, cara bayar, dan rincian setiap pesanan ada di sana.</> },
  ];
  return (
    <section id="faq" className="scroll-mt-24 pt-12" aria-labelledby="faqJudul" data-muncul>
      <div className="mb-4">
        <span className="eyebrow mb-1">Tanya jawab</span>
        <h2 id="faqJudul" className="m-0">Yang sering <em className="font-serif">ditanyakan</em></h2>
      </div>
      <div className="grid gap-2.5 lg:grid-cols-2 lg:items-start lg:gap-x-4">
        {daftar.map((d) => (
          <details key={d.t} className="faq group rounded-2xl bg-white px-5 py-4 shadow-[var(--shadow-lembut)]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium [&::-webkit-details-marker]:hidden">
              {d.t}
              <span aria-hidden="true" className="grid size-7 flex-none place-items-center rounded-full bg-[#f1e9fa] text-lg leading-none text-[#5e3a8c] transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2.5 mb-0 text-sm leading-relaxed text-redup">{d.j}</p>
          </details>
        ))}
      </div>
      <p className="mt-4 text-sm text-redup">Masih ada pertanyaan? <a href={wa} target="_blank" rel="noopener">Tanya admin lewat WhatsApp</a>.</p>
    </section>
  );
}
