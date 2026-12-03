// GET /api/admin/orders — semua pesanan, terbaru di atas.
import { semua } from "@/lib/server/db";
import { json, rute } from "@/lib/server/http";
import { rapikanSemua } from "@/lib/server/kedaluwarsa";
import { tautanInvoice, wajibAdmin } from "@/lib/server/sesi";

export const GET = rute(async () => {
  await wajibAdmin();
  const list = await rapikanSemua(await semua("orders"));
  return json(list.map((o) => ({ ...o, invoice: tautanInvoice(o.id) })));
});
