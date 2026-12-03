// PATCH /api/admin/orders/:id/pembayaran — terima / tolak bukti transfer, atau tandai lunas.
import { aksiAdmin } from "@/lib/shared/pembayaran";
import { perbarui } from "@/lib/server/db";
import { HttpError, bacaJson, json, rute } from "@/lib/server/http";
import { wajibAdmin } from "@/lib/server/sesi";

export const PATCH = rute<{ id: string }>(async (req, { id }) => {
  await wajibAdmin();
  const b = await bacaJson(req);
  const o = await perbarui("orders", id, (x) => {
    if (!x.pembayaran) throw new HttpError(404, "Pesanan tidak ditemukan.");
    const waktu = new Date().toISOString();
    const r = aksiAdmin(x.pembayaran, b.aksi, b.alasan ?? "", waktu);
    if (r.error) throw new HttpError(400, r.error);
    // DP yang sudah dicek otomatis mengonfirmasi pesanan
    if (r.konfirmasi && x.status === "Menunggu konfirmasi") {
      x.riwayat = [...(x.riwayat?.length ? x.riwayat : [{ status: x.status, waktu: x.dibuat }]), { status: "Dikonfirmasi", waktu }];
      x.status = "Dikonfirmasi";
    }
  });
  if (!o) throw new HttpError(404, "Pesanan tidak ditemukan.");
  return json(o);
});
