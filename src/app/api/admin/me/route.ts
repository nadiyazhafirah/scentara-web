// GET /api/admin/me — cek sesi admin.
import { STATUS_PESANAN } from "@/lib/shared/types";
import { env } from "@/lib/server/env";
import { json, rute } from "@/lib/server/http";
import { wajibAdmin } from "@/lib/server/sesi";

export const GET = rute(async () => {
  await wajibAdmin();
  return json({ username: env.adminUsername, status: STATUS_PESANAN });
});
