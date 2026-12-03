// POST /api/orders/lacak — pembeli melihat status pesanannya.
// Wajib nomor pesanan DAN nomor WA yang sama dengan saat memesan, supaya orang lain tidak bisa menebak.
import { batasLacak } from "@/lib/server/batas-percobaan";
import { HttpError, bacaJson, ipDari, json, rute } from "@/lib/server/http";
import { cariPesananPembeli, ringkasLacak } from "@/lib/server/pesanan";

export const POST = rute(async (req) => {
  const ip = ipDari(req);
  if (batasLacak.terblokir(ip)) throw new HttpError(429, "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");
  const b = await bacaJson(req);
  const o = await cariPesananPembeli(b.id, b.telepon);
  if (!o) {
    batasLacak.catatGagal(ip);
    throw new HttpError(404, "Pesanan tidak ditemukan. Periksa lagi nomor pesanan dan nomor WhatsApp yang dipakai saat memesan.");
  }
  return json(await ringkasLacak(o));
});
