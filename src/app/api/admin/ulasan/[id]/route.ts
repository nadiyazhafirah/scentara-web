// PATCH /api/admin/ulasan/:id — tampilkan / sembunyikan ulasan.
import { perbarui } from "@/lib/server/db";
import { HttpError, bacaJson, json, rute } from "@/lib/server/http";
import { wajibAdmin } from "@/lib/server/sesi";

export const PATCH = rute<{ id: string }>(async (req, { id }) => {
  await wajibAdmin();
  const tampil = Boolean((await bacaJson(req)).tampil);
  const r = await perbarui("reviews", id, (x) => {
    x.tampil = tampil;
  });
  if (!r) throw new HttpError(404, "Ulasan tidak ditemukan.");
  return json(r);
});
