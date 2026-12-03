// GET /api/akun/pesanan/[id] — rincian satu pesanan milik akun yang sedang masuk (untuk halaman Pesanan saya).
import { satu } from "@/lib/server/db";
import { rapikanPesanan } from "@/lib/server/kedaluwarsa";
import { HttpError, json, rute } from "@/lib/server/http";
import { ringkasLacak } from "@/lib/server/pesanan";
import { wajibAkun } from "@/lib/server/sesi";

export const GET = rute<{ id: string }>(async (_req, { id }) => {
  const akun = await wajibAkun();
  const ada = await satu("orders", String(id).toUpperCase().slice(0, 40));
  const o = ada && (await rapikanPesanan(ada));
  if (!o || o.userId !== akun.id) throw new HttpError(404, "Pesanan tidak ditemukan di akunmu.");
  // Penerima ikut dikirim: pesanan ini milik akun yang sedang masuk
  return json({ ...(await ringkasLacak(o)), penerima: o.pelanggan });
});
