// Angka ringkas di atas daftar pesanan.
import { rupiah } from "@/lib/shared/format";
import type { Pesanan } from "@/lib/shared/types";

export function StatistikPesanan({ orders }: { orders: Pesanan[] }) {
  const sah = orders.filter((o) => o.status !== "Dibatalkan");
  const angka: [string, string | number][] = [
    ["Perlu dikonfirmasi", orders.filter((o) => o.status === "Menunggu konfirmasi").length],
    ["Bukti bayar perlu dicek", orders.filter((o) => ["Verifikasi DP", "Verifikasi pelunasan"].includes(o.pembayaran?.status ?? "")).length],
    ["Sedang berjalan", orders.filter((o) => !["Selesai", "Dibatalkan"].includes(o.status)).length],
    ["Botol custom dipesan", sah.flatMap((o) => o.items).filter((i) => i.tipe === "custom").reduce((s, i) => s + (i.qty || 1), 0)],
    ["Total penjualan", rupiah(sah.reduce((s, o) => s + o.total, 0))],
  ];
  return (
    <div className="mb-5 grid grid-cols-2 gap-2.5 md:grid-cols-5">
      {angka.map(([k, v]) => (
        <div key={k} className="rounded-kartu bg-white px-4 py-3.5 shadow-lembut">
          <small className="block text-xs text-redup">{k}</small>
          <b className="text-xl">{v}</b>
        </div>
      ))}
    </div>
  );
}
