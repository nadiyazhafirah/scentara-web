// GET /api/admin/pengaturan — tarif ongkir & rekening. PUT — simpan perubahan.
import { bacaJson, json, rute } from "@/lib/server/http";
import { ambilPengaturan, bersihkanPengaturan, simpanPengaturan } from "@/lib/server/pengaturan";
import { wajibAdmin } from "@/lib/server/sesi";

export const GET = rute(async () => {
  await wajibAdmin();
  return json(await ambilPengaturan());
});

export const PUT = rute(async (req) => {
  await wajibAdmin();
  return json(await simpanPengaturan(bersihkanPengaturan(await bacaJson(req))));
});
