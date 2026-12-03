// PUT /api/admin/bahan/:id — ubah bahan. DELETE — hapus bahan.
import { HttpError, bacaJson, json, rute } from "@/lib/server/http";
import { simpanBahan } from "@/lib/server/kelola-bahan";
import { wajibAdmin } from "@/lib/server/sesi";
import { bersihkanBahanAdmin, namaSama } from "@/lib/server/validasi-admin";

export const PUT = rute<{ id: string }>(async (req, { id }) => {
  await wajibAdmin();
  const data = bersihkanBahanAdmin(await bacaJson(req));
  return json(
    await simpanBahan((list) => {
      const x = list.find((y) => y.id === id);
      if (!x) throw new HttpError(404, "Bahan tidak ditemukan.");
      if (list.some((y) => y.id !== x.id && namaSama(y.nama, data.nama))) throw new HttpError(409, "Bahan dengan nama ini sudah ada.");
      if (x.lapisan !== data.lapisan && list.filter((y) => y.lapisan === x.lapisan).length <= 1)
        throw new HttpError(400, `Lapisan ${x.lapisan} harus punya minimal 1 bahan.`);
      Object.assign(x, data); // id tetap, supaya racikan lama tetap terbaca
    }),
  );
});

export const DELETE = rute<{ id: string }>(async (_req, { id }) => {
  await wajibAdmin();
  return json(
    await simpanBahan((list) => {
      const i = list.findIndex((y) => y.id === id);
      if (i < 0) throw new HttpError(404, "Bahan tidak ditemukan.");
      if (list.filter((y) => y.lapisan === list[i].lapisan).length <= 1)
        throw new HttpError(400, `Lapisan ${list[i].lapisan} harus punya minimal 1 bahan.`);
      list.splice(i, 1);
    }),
  );
});
