// PUT /api/admin/jenis/:id — ubah jenis parfum. DELETE — hapus (ditolak bila masih dipakai produk).
import { semua } from "@/lib/server/db";
import { HttpError, bacaJson, json, rute } from "@/lib/server/http";
import { simpanJenis } from "@/lib/server/kelola-bahan";
import { wajibAdmin } from "@/lib/server/sesi";
import { bersihkanJenis, namaSama } from "@/lib/server/validasi-admin";

export const PUT = rute<{ id: string }>(async (req, { id }) => {
  await wajibAdmin();
  const data = bersihkanJenis(await bacaJson(req));
  return json(
    await simpanJenis((list) => {
      const x = list.find((y) => y.id === id);
      if (!x) throw new HttpError(404, "Jenis parfum tidak ditemukan.");
      if (list.some((y) => y.id !== x.id && namaSama(y.nama, data.nama))) throw new HttpError(409, "Jenis dengan nama ini sudah ada.");
      Object.assign(x, data);
    }),
  );
});

export const DELETE = rute<{ id: string }>(async (_req, { id }) => {
  await wajibAdmin();
  const dipakai = (await semua("products", { konsentrasi: id })).map((p) => p.nama);
  if (dipakai.length)
    throw new HttpError(400, `Masih dipakai produk: ${dipakai.slice(0, 3).join(", ")}${dipakai.length > 3 ? ", dll." : ""}. Ganti jenis produk itu dulu.`);
  return json(
    await simpanJenis((list) => {
      const i = list.findIndex((y) => y.id === id);
      if (i < 0) throw new HttpError(404, "Jenis parfum tidak ditemukan.");
      if (list.length <= 1) throw new HttpError(400, "Minimal harus ada 1 jenis parfum.");
      list.splice(i, 1);
    }),
  );
});
