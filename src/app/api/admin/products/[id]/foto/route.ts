// POST /api/admin/products/:id/foto — unggah foto katalog (JPG/PNG/WebP, maks. 2,5 MB, maks. 6 foto).
import crypto from "node:crypto";
import { hapusBerkas, simpanBerkas } from "@/lib/server/berkas";
import { perbarui, satu } from "@/lib/server/db";
import { BATAS_BODY_GAMBAR, bacaDataUrl } from "@/lib/server/gambar";
import { HttpError, bacaJson, json, rute } from "@/lib/server/http";
import { wajibAdmin } from "@/lib/server/sesi";

const MAKS_FOTO = 6;

export const POST = rute<{ id: string }>(async (req, { id }) => {
  await wajibAdmin();
  const { buf, ext, mime } = bacaDataUrl((await bacaJson(req, BATAS_BODY_GAMBAR)).gambar);
  const p = await satu("products", id);
  if (!p) throw new HttpError(404, "Produk tidak ditemukan.");
  if ((p.foto ?? []).length >= MAKS_FOTO) throw new HttpError(400, `Maksimal ${MAKS_FOTO} foto per produk. Hapus salah satu dulu.`);

  const file = `${p.id}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  await simpanBerkas("foto", file, buf, mime);
  const baru = await perbarui("products", id, (x) => {
    x.foto = [...(x.foto ?? []), file];
  }).catch(async (e) => {
    await hapusBerkas("foto", file).catch(() => {});
    throw e;
  });
  return json(baru, 201);
});
