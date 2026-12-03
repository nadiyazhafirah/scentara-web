// POST /api/akun/keluar — hapus cookie sesi pelanggan.
import { json, rute } from "@/lib/server/http";
import { hapusSesiAkun } from "@/lib/server/sesi";

export const POST = rute(async () => {
  await hapusSesiAkun();
  return json({ ok: true });
});
