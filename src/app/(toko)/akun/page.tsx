// Akun pelanggan: masuk/daftar dan dasbor.
import type { Metadata } from "next";
import { Akun } from "@/components/akun/Akun";
import { bahanDanJenis, produkDenganRating } from "@/lib/server/katalog";
import { ambilPengaturan } from "@/lib/server/pengaturan";

export const metadata: Metadata = { title: "Akun" };
export const dynamic = "force-dynamic";

type Params = Promise<{ mode?: string | string[]; lanjut?: string | string[] }>;

export default async function HalamanAkun({ searchParams }: { searchParams: Params }) {
  const { mode, lanjut } = await searchParams;
  const [produk, { jenis }, { hargaRacik }] = await Promise.all([produkDenganRating(), bahanDanJenis(), ambilPengaturan()]);
  // Hanya halaman di situs ini (mis. /keranjang), supaya tidak bisa dipakai mengalihkan ke situs lain
  const tujuan = typeof lanjut === "string" && /^\/[a-z-]+$/.test(lanjut) ? lanjut : null;
  return <Akun produk={produk} jenis={jenis} hargaRacik={hargaRacik} modeAwal={mode === "daftar" ? "daftar" : "masuk"} lanjut={tujuan} />;
}
