// POST /api/price — harga racikan custom (jenis, ukuran, bentuk botol, label nama).
import { hitungHarga, type InputHarga } from "@/lib/shared/opsi";
import { bacaJson, json, rute } from "@/lib/server/http";
import { bahanDanJenis } from "@/lib/server/katalog";
import { ambilPengaturan } from "@/lib/server/pengaturan";

export const POST = rute(async (req) => {
  const [b, { jenis }, { hargaRacik }] = await Promise.all([bacaJson(req), bahanDanJenis(), ambilPengaturan()]);
  return json(hitungHarga(b as InputHarga, jenis, hargaRacik));
});
