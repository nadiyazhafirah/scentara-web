// Detail produk: galeri/botol 3D, info & harga, ulasan, dan produk serupa.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BarisProduk } from "@/components/beranda/BarisProduk";
import { DetailProduk } from "@/components/produk/InfoProduk";
import { UlasanProduk } from "@/components/produk/UlasanProduk";
import { KepalaBagian } from "@/components/umum/KepalaBagian";
import { produkDenganRating, ulasanProduk } from "@/lib/server/katalog";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = (await produkDenganRating()).find((x) => x.id === id);
  return p ? { title: p.nama, description: p.deskripsi } : { title: "Produk tidak ditemukan" };
}

export default async function HalamanProduk({ params }: Props) {
  const { id } = await params;
  const produk = await produkDenganRating();
  const p = produk.find((x) => x.id === id);
  if (!p) notFound();
  const ulasan = await ulasanProduk(p.id);
  const keluarga = (x: string) => x.split(" ")[0];
  const mirip = produk
    .filter((x) => x.id !== p.id)
    .sort((a, b) => Number(keluarga(b.keluarga) === keluarga(p.keluarga)) - Number(keluarga(a.keluarga) === keluarga(p.keluarga)) || b.rating - a.rating)
    .slice(0, 6);

  return (
    <main className="wrap pb-14">
      <DetailProduk p={p} />
      <section className="scroll-mt-20 pt-9" id="ulasan">
        <KepalaBagian judul="Ulasan pembeli" ket="Hanya dari pembeli yang pesanannya sudah selesai" />
        <UlasanProduk nama={p.nama} u={ulasan} />
      </section>
      <section className="pt-9">
        <KepalaBagian judul="Mungkin kamu suka" ket="Parfum lain dengan karakter serupa" />
        <BarisProduk produk={mirip} />
      </section>
    </main>
  );
}
