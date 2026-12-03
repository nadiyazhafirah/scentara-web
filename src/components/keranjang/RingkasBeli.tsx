"use client";
// Kartu produk untuk checkout "Beli sekarang": gambar besar, detail, jumlah, dan info singkat cara pesan.
import Link from "next/link";
import { rupiah } from "@/lib/shared/format";
import type { ItemKeranjang, Opsi } from "@/lib/shared/types";
import { BotolGambar } from "@/components/umum/BotolGambar";
import { Ikon } from "@/components/umum/Ikon";

const LANGKAH = [
  { ikon: "keranjang" as const, judul: "Pesan langsung di web", ket: "Rincian pesanan dan cara bayar langsung muncul setelah kamu memesan." },
  { ikon: "gembok" as const, judul: "Transfer ke rekening toko", ket: "Rekening tujuan muncul setelah pesanan dibuat." },
  { ikon: "cari" as const, judul: "Lacak kapan saja", ket: "Cek status pesanan dengan nomor pesanan di halaman Lacak." },
];

export function RingkasBeli({ item, opsi, jumlahKeranjang, onQty }: { item: ItemKeranjang; opsi: Opsi; jumlahKeranjang: number; onQty: (qty: number) => void }) {
  const custom = item.tipe === "custom";
  const bentuk = opsi.shapes.find((s) => s.id === item.botol?.bentuk)?.nama;
  const jenis = opsi.concentrations.find((c) => c.id === item.konsentrasi)?.nama;
  const kembali = custom ? "/racik" : item.productId ? `/produk/${item.productId}` : "/koleksi";
  const detail = [`${item.ukuran} ml`, custom ? jenis : null, custom && bentuk ? `Botol ${bentuk}` : null, custom ? item.formula?.keluarga_aroma : null].filter(Boolean);

  return (
    <div className="grid gap-4 md:sticky md:top-24">
      <section className="panel overflow-hidden p-0!">
        <div className="relative grid grid-cols-[110px_1fr] items-center gap-4 p-4 sm:grid-cols-[150px_1fr] sm:p-5">
          <div className="h-[150px] overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_35%,#fff,var(--color-panel)_70%)] sm:h-[200px]">
            <BotolGambar botol={{ ...item.botol, nama: item.botol?.nama ?? "" }} w={300} h={400} />
          </div>
          <div className="min-w-0">
            <span className="tag">{custom ? "Racikan custom" : "Koleksi"}</span>
            <h2 className="mt-2 mb-1 text-[1.35rem] leading-tight sm:text-[1.6rem]">{item.nama}</h2>
            <p className="m-0 text-sm text-redup">{detail.join(" · ")}</p>
            <p className="mt-3 mb-0 text-lg font-semibold tabular-nums">{rupiah(item.harga)} <small className="text-xs font-normal text-redup">/ botol</small></p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-garis bg-white p-1">
                <button type="button" aria-label="Kurangi" className="size-8 rounded-full text-lg leading-none hover:bg-panel disabled:opacity-40" disabled={item.qty <= 1} onClick={() => onQty(item.qty - 1)}>−</button>
                <span className="min-w-8 text-center font-semibold tabular-nums" aria-live="polite">{item.qty}</span>
                <button type="button" aria-label="Tambah" className="size-8 rounded-full text-lg leading-none hover:bg-panel disabled:opacity-40" disabled={item.qty >= 20} onClick={() => onQty(item.qty + 1)}>+</button>
              </div>
              <Link href={kembali} className="text-sm text-redup underline-offset-2 hover:text-tinta">{custom ? "Ubah racikan" : "Ganti ukuran"}</Link>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-garis bg-panel/60 px-5 py-3 text-sm">
          <span>Subtotal ({item.qty} botol)</span>
          <b className="tabular-nums">{rupiah(item.harga * item.qty)}</b>
        </div>
      </section>

      <ul className="m-0 hidden list-none gap-3 p-0 md:grid">
        {LANGKAH.map((l) => (
          <li key={l.judul} className="flex items-start gap-3 text-sm">
            <span className="grid size-9 flex-none place-items-center rounded-full bg-white shadow-[inset_0_0_0_1px_var(--color-garis)]"><Ikon nama={l.ikon} ukuran={16} /></span>
            <span><b className="block font-semibold">{l.judul}</b><span className="text-redup">{l.ket}</span></span>
          </li>
        ))}
      </ul>

      {jumlahKeranjang > 0 && (
        <p className="hint m-0">Isi <Link href="/keranjang">keranjangmu</Link> ({jumlahKeranjang} item) tetap tersimpan dan tidak ikut dipesan.</p>
      )}
    </div>
  );
}
