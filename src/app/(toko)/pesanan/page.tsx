// Pesanan saya: daftar dan rincian pesanan milik akun yang sedang masuk.
import type { Metadata } from "next";
import { PesananSaya } from "@/components/pesanan/PesananSaya";
import { ambilOpsi } from "@/lib/server/opsi-toko";

export const metadata: Metadata = { title: "Pesanan saya" };
export const dynamic = "force-dynamic";

export default async function HalamanPesanan({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const { id } = await searchParams;
  const idPesanan = typeof id === "string" ? id.slice(0, 40) : "";
  return <PesananSaya key={idPesanan} opsi={await ambilOpsi()} idPesanan={idPesanan} />;
}
