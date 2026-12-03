// PATCH /api/admin/orders/:id — ubah status pesanan dan/atau catatan admin.
import { saatSelesai } from "@/lib/shared/pembayaran";
import { STATUS_PESANAN, type StatusPesanan } from "@/lib/shared/types";
import { perbarui } from "@/lib/server/db";
import { HttpError, bacaJson, json, rute } from "@/lib/server/http";
import { wajibAdmin } from "@/lib/server/sesi";

export const PATCH = rute<{ id: string }>(async (req, { id }) => {
  await wajibAdmin();
  const b = await bacaJson(req);
  const status = b.status as StatusPesanan | undefined;
  if (status !== undefined && !STATUS_PESANAN.includes(status)) throw new HttpError(400, "Status tidak dikenal.");
  const o = await perbarui("orders", id, (x) => {
    if (status !== undefined && status !== x.status) {
      const waktu = new Date().toISOString();
      x.riwayat = [...(x.riwayat?.length ? x.riwayat : [{ status: x.status, waktu: x.dibuat }]), { status, waktu }];
      x.status = status;
      // COD dibayar ke kurir saat paket diterima
      if (status === "Selesai") saatSelesai(x.pembayaran, waktu);
    }
    if (b.catatanAdmin !== undefined) x.catatanAdmin = String(b.catatanAdmin).slice(0, 1000);
  });
  if (!o) throw new HttpError(404, "Pesanan tidak ditemukan.");
  return json(o);
});
