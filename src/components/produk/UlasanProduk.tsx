// Ringkasan rating dan daftar ulasan pembeli untuk satu produk.
import Link from "next/link";
import { tanggal } from "@/lib/shared/format";
import type { RingkasanUlasan } from "@/lib/shared/types";
import { Bintang } from "@/components/umum/Bintang";

export function UlasanProduk({ nama, u }: { nama: string; u: RingkasanUlasan }) {
  if (!u.jumlah)
    return (
      <div className="panel empty" data-muncul>
        Belum ada ulasan untuk {nama}.<br />
        <small className="hint">Sudah membeli? Tulis ulasan dari menu <Link href="/pesanan">Pesanan saya</Link> setelah pesananmu selesai.</small>
      </div>
    );
  return (
    <div className="grid items-start gap-4 md:grid-cols-[280px_1fr]">
      <div className="panel grid gap-3" data-muncul>
        <div className="flex flex-col items-start">
          <b className="text-4xl font-semibold">{u.rata.toFixed(1)}</b>
          <Bintang nilai={u.rata} />
          <small className="hint">{u.jumlah} ulasan</small>
        </div>
        <div className="grid gap-1">
          {u.sebaran.map((x) => (
            <div key={x.bintang} className="grid grid-cols-[14px_1fr_24px] items-center gap-2 text-sm">
              <span>{x.bintang}</span>
              <i className="block h-2 overflow-hidden rounded-full bg-garis"><b className="block h-full bg-bintang" style={{ width: `${(x.jumlah / u.jumlah) * 100}%` }} /></i>
              <small className="text-redup">{x.jumlah}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-3">
        {u.ulasan.slice(0, 20).map((r, i) => (
          <article key={i} className="panel" data-muncul>
            <div className="flex items-center justify-between gap-2"><b>{r.nama}</b><Bintang nilai={r.rating} /></div>
            <p className="my-2">{r.teks}</p>
            <small className="hint">{tanggal(r.dibuat)}{r.ukuran ? ` · ${r.ukuran} ml` : ""} · Pembeli terverifikasi</small>
          </article>
        ))}
      </div>
    </div>
  );
}
