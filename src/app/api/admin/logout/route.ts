// POST /api/admin/logout
import { json, rute } from "@/lib/server/http";
import { hapusSesiAdmin } from "@/lib/server/sesi";

export const POST = rute(async () => {
  await hapusSesiAdmin();
  return json({ ok: true });
});
