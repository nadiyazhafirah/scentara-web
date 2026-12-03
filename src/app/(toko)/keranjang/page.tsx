// Keranjang & checkout.
import type { Metadata } from "next";
import { Suspense } from "react";
import { Keranjang } from "@/components/keranjang/Keranjang";
import { ambilOpsi } from "@/lib/server/opsi-toko";

export const metadata: Metadata = { title: "Keranjang" };
export const dynamic = "force-dynamic";

export default async function HalamanKeranjang() {
  return (
    <Suspense>
      <Keranjang opsi={await ambilOpsi()} />
    </Suspense>
  );
}
