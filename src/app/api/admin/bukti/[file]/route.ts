// GET /api/admin/bukti/:file — foto bukti transfer (privat, hanya admin).
import { ambilBerkas } from "@/lib/server/berkas";
import { HttpError, rute } from "@/lib/server/http";
import { wajibAdmin } from "@/lib/server/sesi";

const FILE_BUKTI = /^[A-Z0-9-]+-[a-f0-9]{12}\.(jpg|png|webp)$/;

export const GET = rute<{ file: string }>(async (_req, { file }) => {
  await wajibAdmin();
  if (!FILE_BUKTI.test(file)) throw new HttpError(400, "Nama file tidak valid.");
  const b = await ambilBerkas("bukti", file);
  if (!b) throw new HttpError(404, "Bukti tidak ditemukan.");
  return new Response(new Uint8Array(b.data), { headers: { "Content-Type": b.mime, "Cache-Control": "private, no-store" } });
});
