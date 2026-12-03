// Riwayat pesanan akun; tiap baris menuju rincian di Pesanan saya.
import Link from "next/link";
import { rupiah, tanggal } from "@/lib/shared/format";
import type { PesananAkun } from "@/lib/shared/types";
import { BotolGambar } from "@/components/umum/BotolGambar";
import { StatusLabel } from "@/components/umum/StatusLabel";

export function DaftarPesananAkun({ pesanan }: { pesanan: PesananAkun[] }) {
  if (!pesanan.length)
    return (
      <div className="empty">
        Belum ada pesanan dari akun ini.
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <Link className="btn btn-kecil" href="/">Belanja koleksi</Link>
          <Link className="btn btn-ghost btn-kecil" href="/racik">Racik sendiri</Link>
        </div>
      </div>
    );
  return (
    <div className="grid gap-2.5">
      {pesanan.map((o) => (
        <Link key={o.id} href={`/pesanan?id=${encodeURIComponent(o.id)}`}
          className="grid grid-cols-[auto_1fr] items-center gap-3.5 rounded-kartu bg-white p-3.5 text-tinta no-underline shadow-lembut transition hover:-translate-y-0.5 md:grid-cols-[auto_1fr_auto]">
          <span className="flex -space-x-5">
            {o.items.slice(0, 3).map((i, n) => (
              <span key={n} className="h-16 w-12 overflow-hidden rounded-xl border-2 border-white bg-panel">
                <BotolGambar botol={{ ...i.botol, nama: "" }} w={120} h={160} />
              </span>
            ))}
          </span>
          <span className="min-w-0">
            <b>{o.id}</b>
            <small className="block text-redup">{tanggal(o.dibuat)} · {o.jumlah} botol</small>
            <small className="block truncate text-redup">{o.items.slice(0, 3).map((i) => i.nama).join(", ")}</small>
          </span>
          <span className="col-span-full flex items-center justify-between gap-2 md:col-span-1 md:flex-col md:items-end">
            <StatusLabel status={o.status} />
            <b>{rupiah(o.total)}</b>
          </span>
        </Link>
      ))}
    </div>
  );
}
