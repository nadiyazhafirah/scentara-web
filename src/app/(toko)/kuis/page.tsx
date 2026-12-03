// Kuis "Temukan aromamu".
import type { Metadata } from "next";
import { Kuis } from "@/components/kuis/Kuis";
import { bahanDanJenis } from "@/lib/server/katalog";
import { PERTANYAAN } from "@/lib/shared/kuis";

export const metadata: Metadata = { title: "Kuis Aroma" };
export const dynamic = "force-dynamic";

export default async function HalamanKuis() {
  const { bahan } = await bahanDanJenis();
  return <Kuis pertanyaan={PERTANYAAN} bahan={bahan} />;
}
