// Halaman Racik: pilihan bahan, jenis, dan botol dibaca di server lalu diberikan ke komponen interaktif.
import type { Metadata } from "next";
import { Suspense } from "react";
import { Racik } from "@/components/racik/Racik";
import { ambilOpsi } from "@/lib/server/opsi-toko";

export const metadata: Metadata = { title: "Racik Parfum" };
export const dynamic = "force-dynamic";

export default async function HalamanRacik() {
  const opsi = await ambilOpsi();
  return (
    <Suspense>
      <Racik opsi={opsi} />
    </Suspense>
  );
}
