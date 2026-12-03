// Koleksi: semua parfum siap pakai dengan pencarian dan filter (?filter=Terlaris, #favorit).
import type { Metadata } from "next";
import { Katalog, type Filter } from "@/components/beranda/Katalog";
import { produkDenganRating } from "@/lib/server/katalog";

export const metadata: Metadata = { title: "Koleksi", description: "Koleksi parfum siap pakai Scentara: cari berdasarkan nama atau aroma." };
export const dynamic = "force-dynamic";

export default async function HalamanKoleksi({ searchParams }: { searchParams: Promise<{ filter?: string | string[] }> }) {
  const [{ filter }, produk] = await Promise.all([searchParams, produkDenganRating()]);
  // Daftar sama dengan FILTER di Katalog (konstanta modul klien tidak bisa dibaca dari server)
  const awal = (["Semua", "Favorit", "Terlaris", "Baru", "Unisex", "Wanita", "Pria"] as Filter[]).find((f) => f === filter);
  return (
    <main className="wrap pt-7 pb-14">
      <header className="mb-4 max-w-[640px]" data-muncul>
        <span className="eyebrow">Koleksi</span>
        <h1 className="mt-1 mb-2 text-[clamp(2rem,4vw,2.9rem)]">Parfum <em className="teks-kilau">siap pakai</em></h1>
        <p className="m-0 text-sm text-redup md:text-base">Racikan pilihan peracik kami. Cari berdasarkan nama atau aroma, atau simpan favoritmu dengan ikon hati.</p>
      </header>
      <Katalog produk={produk} awal={awal} />
    </main>
  );
}
