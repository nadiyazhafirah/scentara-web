"use client";
// Langkah 3: ringkasan racikan, jumlah botol, simpan ke akun, dan masukkan ke keranjang.
import type { ReactNode } from "react";
import { rupiah } from "@/lib/shared/format";
import { labelKecil } from "./Blok";

interface Props {
  nama: string;
  chips: string[];
  formula: ReactNode;
  qty: number;
  onQty: (n: number) => void;
  totalPerBotol: number;
}

export function LangkahRingkasan({ nama, chips, formula, qty, onQty, totalPerBotol }: Props) {
  const atur = (n: number) => onQty(Math.max(1, Math.min(20, Math.round(n) || 1)));
  return (
    <>
      <div data-muncul className="panel px-4 py-[18px] md:px-6 md:py-[22px]">
        <span className="eyebrow">Parfum racikanmu</span>
        <h2 className="mt-0.5 mb-1.5 text-2xl">{nama}</h2>
        <div className="mt-1 mb-3.5 flex flex-wrap gap-1.5">
          {chips.map((c) => <span key={c} className="rounded-full bg-blush px-3 py-0.5 text-xs">{c}</span>)}
        </div>
        {formula}
      </div>
      <div data-muncul className="panel flex flex-wrap items-center justify-between gap-4 px-4 py-[18px] md:px-6">
        <div>
          <span className={labelKecil} id="lblQty">Jumlah botol</span>
          <div className="inline-flex items-center overflow-hidden rounded-xl border-[1.5px] border-garis" role="group" aria-labelledby="lblQty">
            <button type="button" aria-label="Kurangi" className="h-[42px] w-10 bg-white text-xl hover:bg-panel" onClick={() => atur(qty - 1)}>−</button>
            <input type="number" min={1} max={20} value={qty} aria-labelledby="lblQty" onChange={(e) => atur(Number(e.target.value))}
              className="w-[52px]! rounded-none! border-0! px-0! text-center font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
            <button type="button" aria-label="Tambah" className="h-[42px] w-10 bg-white text-xl hover:bg-panel" onClick={() => atur(qty + 1)}>+</button>
          </div>
        </div>
        <div className="text-right"><span className="hint">Total</span><b className="block text-2xl">{rupiah(totalPerBotol * qty)}</b></div>
      </div>
      <div data-muncul className="rounded-2xl bg-[#f6f0fc] px-4 py-3.5 text-sm leading-relaxed md:px-6">
        <b className="mb-1 block">Setelah ini</b>
        <ol className="m-0 grid list-decimal gap-0.5 pl-5 text-redup">
          <li>Checkout di keranjang. Rincian pesanan dan cara bayar langsung tampil di web.</li>
          <li>Bayar DP 50%. Peracik kami mulai meracik parfummu.</li>
          <li>Lunasi sisanya, lalu parfum dikirim. Statusnya bisa dipantau di halaman Lacak.</li>
        </ol>
      </div>
    </>
  );
}
