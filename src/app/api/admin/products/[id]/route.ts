// PUT /api/admin/products/:id — ubah produk. DELETE — hapus produk beserta fotonya.
import { hapusBerkas } from "@/lib/server/berkas";
import { hapus, perbarui } from "@/lib/server/db";
import { HttpError, bacaJson, json, rute } from "@/lib/server/http";
import { bahanDanJenis } from "@/lib/server/katalog";
import { wajibAdmin } from "@/lib/server/sesi";
import { bersihkanProduk } from "@/lib/server/validasi-admin";

export const PUT = rute<{ id: string }>(async (req, { id }) => {
  await wajibAdmin();
  const [b, { jenis }] = await Promise.all([bacaJson(req), bahanDanJenis()]);
  const p = await perbarui("products", id, (x) => {
    Object.assign(x, bersihkanProduk(b, jenis, x));
  });
  if (!p) throw new HttpError(404, "Produk tidak ditemukan.");
  return json(p);
});

export const DELETE = rute<{ id: string }>(async (_req, { id }) => {
  await wajibAdmin();
  const lama = await hapus("products", id);
  if (!lama) throw new HttpError(404, "Produk tidak ditemukan.");
  await Promise.all((lama.foto ?? []).map((f) => hapusBerkas("foto", f).catch(() => {})));
  return json({ ok: true });
});
