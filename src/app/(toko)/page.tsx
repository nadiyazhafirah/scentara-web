// Beranda: hero atelier, cara kerja, Terlaris/Baru, kenapa Scentara, kuis & racik, ulasan (bila ada), tanya jawab.
// Katalog lengkap ada di halaman /koleksi.
import Link from "next/link";
import { BarisProduk } from "@/components/beranda/BarisProduk";
import { CaraKerja } from "@/components/beranda/CaraKerja";
import { Faq } from "@/components/beranda/Faq";
import { HeroAtelier } from "@/components/beranda/HeroAtelier";
import { KenapaScentara } from "@/components/beranda/KenapaScentara";
import { LihatSemua } from "@/components/beranda/LihatSemua";
import { PromoDuo } from "@/components/beranda/Promosi";
import { Testimoni } from "@/components/beranda/Testimoni";
import { KepalaBagian } from "@/components/umum/KepalaBagian";
import { produkDenganRating, ulasanTerbaru } from "@/lib/server/katalog";
import { ambilOpsi } from "@/lib/server/opsi-toko";

// Data selalu dibaca saat halaman dibuka (katalog bisa diubah admin kapan saja)
export const dynamic = "force-dynamic";

export default async function Beranda() {
  const [produk, ulasan, opsi] = await Promise.all([produkDenganRating(), ulasanTerbaru().catch(() => []), ambilOpsi()]);
  const terlaris = [...produk.filter((p) => p.terlaris), ...produk.filter((p) => !p.terlaris && p.rating >= 4.7)];

  return (
    <main>
      {/* Hero penuh dari tepi ke tepi layar; bagian lain memakai wadah .wrap */}
      <HeroAtelier />
      <div className="wrap">
        <CaraKerja />

        {/* Layar lebar: Terlaris & Baru Datang berdampingan supaya tidak ada ruang kosong */}
        <div className="grid xl:grid-cols-2 xl:gap-x-10">
          <section className="min-w-0 pt-9">
            <KepalaBagian judul="Terlaris" ket="Parfum paling diminati pelanggan" kanan={<LihatSemua filter="Terlaris" />} />
            <BarisProduk produk={terlaris} setengah />
          </section>
          <section className="min-w-0 pt-9">
            <KepalaBagian judul="Baru Datang" ket="Koleksi parfum terbaru" kanan={<LihatSemua filter="Baru" />} />
            <BarisProduk produk={produk.filter((p) => p.baru)} setengah />
          </section>
        </div>
        <div className="mt-5 flex justify-center">
          <Link href="/koleksi" className="btn btn-ghost">Lihat semua koleksi ({produk.length} parfum)</Link>
        </div>

        <KenapaScentara />
        <PromoDuo />

        {/* Ulasan asli dari pembeli; bagian ini tidak tampil sebelum ada ulasan */}
        {ulasan.length > 0 && <section className="mt-12"><Testimoni ulasan={ulasan} /></section>}

        <Faq opsi={opsi} />
      </div>
    </main>
  );
}
