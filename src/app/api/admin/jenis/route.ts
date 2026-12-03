// POST /api/admin/jenis — tambah jenis parfum (kadar konsentrasi).
import { HttpError, bacaJson, json, rute } from "@/lib/server/http";
import { simpanJenis } from "@/lib/server/kelola-bahan";
import { wajibAdmin } from "@/lib/server/sesi";
import { bersihkanJenis, idBaru, namaSama } from "@/lib/server/validasi-admin";

export const POST = rute(async (req) => {
  await wajibAdmin();
  const data = bersihkanJenis(await bacaJson(req));
  const list = await simpanJenis((list) => {
    if (list.some((x) => namaSama(x.nama, data.nama))) throw new HttpError(409, "Jenis dengan nama ini sudah ada.");
    if (list.length >= 12) throw new HttpError(400, "Maksimal 12 jenis parfum.");
    list.push({ id: idBaru(data.nama, list), ...data });
  });
  return json(list, 201);
});
