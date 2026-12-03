"use client";
// Paket sampel: 3 botol kecil (versi utama + dua arah pilihan) sebelum memesan botol penuh.
import { useState } from "react";
import { rupiah } from "@/lib/shared/format";
import { ARAH, HARGA_SAMPEL, ISI_SAMPEL_ML, JUMLAH_VARIAN_SAMPEL } from "@/lib/shared/racik-pintar";

interface Props {
  onPesan: (arah: [string, string]) => void;
}

export function PaketSampel({ onPesan }: Props) {
  const [arah, setArah] = useState<[string, string]>(["manis", "segar"]);
  const pilih = (i: 0 | 1, id: string) => setArah((a) => (i === 0 ? [id, a[1] === id ? a[0] : a[1]] : [a[0] === id ? a[1] : a[0], id]));
  const pilihan = ARAH;
  return (
    <section aria-labelledby="judulSampel" className="mt-4 overflow-hidden rounded-[16px] bg-gradient-to-br from-[#f6eefc] to-[#fdeef3] px-4 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-[340px]">
          <span className="eyebrow">Belum yakin?</span>
          <h3 id="judulSampel" className="mt-0.5 mb-1 text-lg">Coba dulu paket sampel</h3>
          <p className="m-0 text-sm leading-snug text-redup">
            {JUMLAH_VARIAN_SAMPEL} botol kecil × {ISI_SAMPEL_ML} ml dengan tiga versi racikanmu. Pakai beberapa hari, lalu pilih satu untuk dibuat botol penuh.
          </p>
        </div>
        <div>
          <b className="block text-xl">{rupiah(HARGA_SAMPEL)}</b>
          <span className="hint text-xs">dipotong dari pesanan botol penuh</span>
        </div>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl bg-white/80 px-3 py-2 text-sm">
          <b className="block text-[0.72rem] font-semibold text-redup uppercase">Sampel 1</b>Versi utama
        </div>
        {([0, 1] as const).map((i) => (
          <label key={i} className="rounded-xl bg-white/80 px-3 py-2 text-sm">
            <b className="block text-[0.72rem] font-semibold text-redup uppercase">Sampel {i + 2}</b>
            <select value={arah[i]} onChange={(e) => pilih(i, e.target.value)}
              className="mt-0.5 w-full! rounded-lg! border-garis! bg-white! px-2! py-1! text-sm!">
              {pilihan.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-xs leading-snug text-redup">Setelah sampel dibayar, nomor pesanannya jadi kode potongan saat memesan botol penuh.</span>
        <button type="button" className="btn btn-ghost w-full bg-white md:w-auto" onClick={() => onPesan(arah)}>Pesan paket sampel</button>
      </div>
    </section>
  );
}
