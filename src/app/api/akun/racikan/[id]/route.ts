// DELETE /api/akun/racikan/:id — hapus racikan tersimpan.
import { perbarui } from "@/lib/server/db";
import { json, rute } from "@/lib/server/http";
import { wajibAkun } from "@/lib/server/sesi";

export const DELETE = rute<{ id: string }>(async (_req, { id }) => {
  const akun = await wajibAkun();
  await perbarui("users", akun.id, (x) => {
    x.racikan = (x.racikan ?? []).filter((r) => r.id !== id);
  });
  return json({ ok: true });
});
