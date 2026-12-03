// POST /api/ongkir — ongkos kirim dari isi keranjang (ukuran x jumlah) dan wilayah tujuan.
import { opsiOngkir } from "@/lib/shared/pengiriman";
import { HttpError, bacaJson, json, rute } from "@/lib/server/http";
import { ambilPengaturan } from "@/lib/server/pengaturan";

export const POST = rute(async (req) => {
  const b = await bacaJson(req);
  const items = Array.isArray(b.items) ? b.items.slice(0, 50) : [];
  const o = opsiOngkir(items, b.wilayah, (await ambilPengaturan()).tarif);
  if (!o) throw new HttpError(400, "Pilih wilayah tujuan.");
  return json(o);
});
