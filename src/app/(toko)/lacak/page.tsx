// Lacak pesanan (nomor pesanan + nomor WhatsApp).
import type { Metadata } from "next";
import { Lacak } from "@/components/lacak/Lacak";
import { ambilOpsi } from "@/lib/server/opsi-toko";

export const metadata: Metadata = { title: "Lacak Pesanan" };
export const dynamic = "force-dynamic";

export default async function HalamanLacak({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const { id } = await searchParams;
  return <Lacak opsi={await ambilOpsi()} idAwal={typeof id === "string" ? id.slice(0, 40) : ""} />;
}
