// Tentang Scentara (dibuat ringkas): konsep toko, dua cara belanja, tiga lapisan aroma, lalu ajakan bertanya.
// Sengaja tidak mengulang isi beranda (Cara kerja, Kenapa Scentara). Tambahkan cerita pendiri atau foto studio bila sudah ada.
import type { Metadata } from "next";
import Link from "next/link";
import { tautanWa } from "@/lib/shared/pesan-wa";
import type { Lapisan } from "@/lib/shared/types";
import { env } from "@/lib/server/env";

const LAPISAN: { id: Lapisan; nama: string; waktu: string; ket: string }[] = [
  { id: "top", nama: "Top notes", waktu: "Kesan pertama", ket: "Tercium paling awal, biasanya segar dan ringan." },
  { id: "heart", nama: "Heart notes", waktu: "Inti aroma", ket: "Karakter utama parfummu, muncul setelah top memudar." },
  { id: "base", nama: "Base notes", waktu: "Jejak akhir", ket: "Paling lama menempel di kulit, hangat dan dalam." },
];



export const metadata: Metadata = { title: "Tentang", description: "Scentara, Bespoke Fragrance Studio: parfum yang diracik dari ceritamu, dalam botol dengan namamu." };

export default function Tentang() {
  return (
    <main className="wrap pt-7 pb-6">
      <header className="max-w-[720px]" data-muncul>
        <span className="eyebrow">Tentang Scentara</span>
        <h1 className="mt-1 mb-3 text-[clamp(2rem,4vw,2.9rem)]">Parfum yang lahir dari <em className="teks-kilau">ceritamu</em></h1>
        <p className="m-0 text-base leading-relaxed text-redup md:text-lg">
          Scentara adalah studio parfum custom. Kami percaya aroma paling berkesan adalah yang mengingatkanmu pada sesuatu:
          hujan sore, rumah nenek, atau pagi di kota yang kamu rindukan.
        </p>
      </header>

      <section className="mt-8 grid gap-4 md:grid-cols-2" data-muncul>
        <div className="rounded-[var(--radius-kartu)] bg-white px-6 py-6 shadow-[var(--shadow-lembut)]">
          <h2 className="mt-0 mb-2 text-xl">Racikan custom</h2>
          <p className="m-0 text-sm leading-relaxed text-redup">
            Ceritakan suasananya atau pilih bahanmu sendiri. Kami racik dengan tangan, lengkap dengan botol dan label namamu.
          </p>
          <Link href="/racik" className="btn mt-4 inline-flex">Mulai meracik</Link>
        </div>
        <div className="rounded-[var(--radius-kartu)] bg-white px-6 py-6 shadow-[var(--shadow-lembut)]">
          <h2 className="mt-0 mb-2 text-xl">Koleksi siap pakai</h2>
          <p className="m-0 text-sm leading-relaxed text-redup">
            Racikan pilihan peracik kami yang siap dipakai, dari segar sampai hangat.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link href="/koleksi" className="btn btn-ghost inline-flex">Lihat koleksi</Link>
            <Link href="/kuis" className="btn btn-ghost inline-flex">Ikuti kuis aroma</Link>
          </div>
        </div>
      </section>

      <section className="mt-12" data-muncul>
        <h2 className="mt-0 mb-5">Satu parfum, tiga lapisan</h2>
        <ol className="m-0 grid list-none gap-6 p-0 md:grid-cols-3">
          {LAPISAN.map((l, i) => (
            <li key={l.id} className="border-t border-garis pt-4">
              <span className="text-xs font-semibold tracking-[0.12em] text-redup uppercase">0{i + 1} · {l.waktu}</span>
              <h3 className="mt-1 mb-1.5 text-lg">{l.nama}</h3>
              <p className="m-0 text-sm leading-relaxed text-redup">{l.ket}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 rounded-[28px] bg-[#1c1b2e] px-6 py-8 text-white md:px-10" data-muncul>
        <h2 className="mt-0 mb-2 text-white">Ada yang ingin ditanyakan?</h2>
        <p className="m-0 max-w-[560px] text-sm leading-relaxed text-white/75">
          Bingung memilih bahan, ingin parfum untuk hadiah, atau mau tanya soal pesanan? Admin kami siap membantu lewat WhatsApp.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <a href={tautanWa(env.waAdmin, "Halo Scentara, saya mau bertanya.")} target="_blank" rel="noopener" className="btn inline-flex bg-white! text-tinta!">Chat admin</a>
          <Link href="/#faq" className="btn btn-ghost inline-flex border-white/40! text-white!">Lihat tanya jawab</Link>
        </div>
      </section>
    </main>
  );
}
