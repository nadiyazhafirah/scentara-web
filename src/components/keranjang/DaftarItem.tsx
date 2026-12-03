"use client";
// Isi keranjang: gambar botol, nama, harga, jumlah, dan tombol hapus.
import Link from "next/link";
import { simpanKeranjang } from "@/lib/client/keranjang";
import { rupiah } from "@/lib/shared/format";
import type { ItemKeranjang, Opsi } from "@/lib/shared/types";
import { BotolGambar } from "@/components/umum/BotolGambar";

export function DaftarItem({ items, opsi, simpan = simpanKeranjang }: { items: ItemKeranjang[]; opsi: Opsi; simpan?: (items: ItemKeranjang[]) => void }) {
  if (!items.length)
    return (
      <div className="empty">
        Keranjang masih kosong.
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <Link className="btn" href="/">Belanja katalog</Link>
          <Link className="btn btn-ghost" href="/racik">Racik sendiri</Link>
        </div>
      </div>
    );
  const ubah = (key: string | undefined, fn: (it: ItemKeranjang) => ItemKeranjang | null) =>
    simpan(items.map((x) => (x.key === key ? fn(x) : x)).filter((x): x is ItemKeranjang => Boolean(x)));
  const namaBentuk = (id?: string) => opsi.shapes.find((s) => s.id === id)?.nama ?? id;

  return (
    <div>
      {items.map((it) => (
        <div key={it.key} className="grid grid-cols-[72px_1fr_auto] items-center gap-4 border-b border-garis py-3.5 last:border-0 md:grid-cols-[84px_1fr_auto]">
          <div className="h-24 overflow-hidden rounded-[14px] bg-panel">
            <BotolGambar botol={{ ...it.botol, nama: it.botol?.nama ?? "" }} w={180} h={240} />
          </div>
          <div className="min-w-0">
            <b>{it.nama}</b> <span className="tag">{it.paket === "sampel" ? "Sampel" : it.tipe === "custom" ? "Custom" : "Katalog"}</span>
            <br />
            <span className="hint">{it.paket === "sampel" ? `${it.varian?.length ?? 3} botol × ${it.ukuran} ml · ${it.varian?.map((v) => v.label).join(", ")}` : <>{it.ukuran} ml{it.tipe === "custom" ? ` · ${it.formula?.keluarga_aroma ?? ""} · botol ${namaBentuk(it.botol.bentuk)}` : ""}</>}</span>
            <br />
            {rupiah(it.harga)}
          </div>
          <div className="text-right">
            <div className="inline-flex items-center gap-1.5">
              <button type="button" aria-label="Kurangi" className="size-[30px] rounded-full border border-garis bg-white" disabled={it.paket === "sampel"} onClick={() => ubah(it.key, (x) => ({ ...x, qty: Math.max(1, x.qty - 1) }))}>−</button>
              <span className="min-w-5 text-center">{it.qty}</span>
              <button type="button" aria-label="Tambah" className="size-[30px] rounded-full border border-garis bg-white" disabled={it.paket === "sampel"} onClick={() => ubah(it.key, (x) => ({ ...x, qty: Math.min(20, x.qty + 1) }))}>+</button>
            </div>
            <button type="button" className="btn btn-ghost btn-kecil mt-2" onClick={() => ubah(it.key, () => null)}>Hapus</button>
          </div>
        </div>
      ))}
    </div>
  );
}
