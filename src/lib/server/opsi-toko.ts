// Semua pilihan toko dalam satu objek (dipakai GET /api/options dan halaman yang dirender di server).
import "server-only";
import { BATAS_TOTAL, BOTTLE_SHAPES, BOTTLE_SIZES, LEVEL_KADAR } from "@/lib/shared/opsi";
import { PERSEN_DP } from "@/lib/shared/pembayaran";
import { EKSPEDISI, METODE_BAYAR } from "@/lib/shared/pengiriman";
import type { Opsi } from "@/lib/shared/types";
import { env, penyediaAI } from "./env";
import { bahanDanJenis } from "./katalog";
import { ambilPengaturan } from "./pengaturan";

export async function ambilOpsi(): Promise<Opsi> {
  const [{ bahan, jenis }, toko] = await Promise.all([bahanDanJenis(), ambilPengaturan()]);
  return {
    concentrations: jenis,
    shapes: BOTTLE_SHAPES,
    sizes: BOTTLE_SIZES,
    bahan,
    levels: LEVEL_KADAR,
    batasTotal: BATAS_TOTAL,
    wilayah: toko.tarif.wilayah,
    tarif: toko.tarif,
    ekspedisi: EKSPEDISI,
    metodeBayar: METODE_BAYAR,
    rekening: toko.rekening,
    hargaRacik: toko.hargaRacik,
    asalKirim: env.asalKirim,
    waAdmin: env.waAdmin,
    persenDp: PERSEN_DP,
    aiMode: penyediaAI ?? "lokal",
  };
}
