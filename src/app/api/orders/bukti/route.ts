// POST /api/orders/bukti — pembeli mengunggah bukti transfer DP / pelunasan.
import crypto from "node:crypto";
import { tahapUnggah, terimaBukti } from "@/lib/shared/pembayaran";
import { hapusBerkas, simpanBerkas } from "@/lib/server/berkas";
import { perbarui } from "@/lib/server/db";
import { BATAS_BODY_GAMBAR, bacaDataUrl } from "@/lib/server/gambar";
import { HttpError, bacaJson, json, rute } from "@/lib/server/http";
import { cariPesananPembeli } from "@/lib/server/pesanan";

export const POST = rute(async (req) => {
  const b = await bacaJson(req, BATAS_BODY_GAMBAR);
  const o = await cariPesananPembeli(b.id, b.telepon);
  if (!o?.pembayaran) throw new HttpError(404, "Pesanan tidak ditemukan.");
  if (o.status === "Dibatalkan") throw new HttpError(400, "Pesanan ini sudah dibatalkan, jadi bukti transfer tidak bisa diunggah. Hubungi admin bila kamu sudah terlanjur transfer.");
  if (!tahapUnggah(o.pembayaran)) throw new HttpError(400, terimaBukti(o.pembayaran, "", "") ?? "Tidak ada pembayaran yang perlu diunggah.");

  const { buf, ext, mime } = bacaDataUrl(b.gambar);
  const nama = `${o.id.replace(/[^A-Z0-9-]/g, "")}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  await simpanBerkas("bukti", nama, buf, mime);

  let gagal: string | null = null;
  const baru = await perbarui("orders", o.id, (x) => {
    if (!x.pembayaran) return;
    gagal = terimaBukti(x.pembayaran, nama, new Date().toISOString());
    if (gagal) throw new HttpError(400, gagal);
  }).catch(async (e) => {
    await hapusBerkas("bukti", nama).catch(() => {});
    throw e;
  });
  return json({ ok: true, pembayaran: { status: baru?.pembayaran?.status } });
});
