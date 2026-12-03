// POST /api/admin/bahan — tambah bahan racik.
import { HttpError, bacaJson, json, rute } from "@/lib/server/http";
import { simpanBahan } from "@/lib/server/kelola-bahan";
import { wajibAdmin } from "@/lib/server/sesi";
import { bersihkanBahanAdmin, idBaru, namaSama } from "@/lib/server/validasi-admin";

export const POST = rute(async (req) => {
  await wajibAdmin();
  const data = bersihkanBahanAdmin(await bacaJson(req));
  const list = await simpanBahan((list) => {
    if (list.some((x) => namaSama(x.nama, data.nama))) throw new HttpError(409, "Bahan dengan nama ini sudah ada.");
    if (list.length >= 60) throw new HttpError(400, "Maksimal 60 bahan.");
    list.push({ id: idBaru(data.nama, list), ...data });
  });
  return json(list, 201);
});
