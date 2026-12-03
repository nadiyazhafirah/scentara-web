// PATCH /api/admin/products/:id/foto/:file — jadikan foto utama. DELETE — hapus foto.
import { hapusBerkas } from "@/lib/server/berkas";
import { perbarui } from "@/lib/server/db";
import { HttpError, json, rute } from "@/lib/server/http";
import { wajibAdmin } from "@/lib/server/sesi";

type P = { id: string; file: string };

export const PATCH = rute<P>(async (_req, { id, file }) => {
  await wajibAdmin();
  const p = await perbarui("products", id, (x) => {
    if (!(x.foto ?? []).includes(file)) throw new HttpError(404, "Foto tidak ditemukan.");
    x.foto = [file, ...x.foto.filter((f) => f !== file)];
  });
  if (!p) throw new HttpError(404, "Foto tidak ditemukan.");
  return json(p);
});

export const DELETE = rute<P>(async (_req, { id, file }) => {
  await wajibAdmin();
  const p = await perbarui("products", id, (x) => {
    if (!(x.foto ?? []).includes(file)) throw new HttpError(404, "Foto tidak ditemukan.");
    x.foto = x.foto.filter((f) => f !== file);
  });
  if (!p) throw new HttpError(404, "Foto tidak ditemukan.");
  await hapusBerkas("foto", file);
  return json(p);
});
