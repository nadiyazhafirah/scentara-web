// POST /api/ulasan — pembeli dengan pesanan Selesai mengulas produk katalog (1x per produk per pesanan).
import type { Ulasan } from "@/lib/shared/types";
import { semua, tambah } from "@/lib/server/db";
import { HttpError, bacaJson, idAcak, json, rute } from "@/lib/server/http";
import { cariPesananPembeli, namaSingkat } from "@/lib/server/pesanan";

export const POST = rute(async (req) => {
  const b = await bacaJson(req);
  const bintang = Math.round(Number(b.rating));
  if (!(bintang >= 1 && bintang <= 5)) throw new HttpError(400, "Pilih rating 1 sampai 5 bintang.");
  const isi = String(b.teks ?? "").trim().slice(0, 500);
  if (isi.length < 5) throw new HttpError(400, "Tulis ulasan minimal 5 karakter.");
  const o = await cariPesananPembeli(b.orderId, b.telepon);
  if (!o) throw new HttpError(404, "Pesanan tidak ditemukan.");
  if (o.status !== "Selesai") throw new HttpError(400, "Ulasan bisa ditulis setelah pesanan selesai.");
  const item = o.items.find((i) => i.tipe === "katalog" && i.productId === b.productId);
  if (!item?.productId) throw new HttpError(400, "Produk ini tidak ada di pesananmu.");
  if ((await semua("reviews", { orderId: o.id })).some((r) => r.productId === item.productId))
    throw new HttpError(409, "Kamu sudah mengulas produk ini untuk pesanan ini.");
  const r: Ulasan = {
    id: idAcak("ULS", 4), productId: item.productId, orderId: o.id, nama: namaSingkat(o.pelanggan.nama),
    rating: bintang, teks: isi, ukuran: item.ukuran ?? null, dibuat: new Date().toISOString(), tampil: true,
  };
  await tambah("reviews", r);
  return json({ ok: true }, 201);
});
