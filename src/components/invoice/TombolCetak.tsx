"use client";
import { Ikon } from "@/components/umum/Ikon";

export function TombolCetak() {
  return (
    <button type="button" className="btn btn-kecil shrink-0 whitespace-nowrap" onClick={() => window.print()}>
      <Ikon nama="cetak" ukuran={16} /> Cetak<span className="hidden sm:inline"> / Simpan PDF</span>
    </button>
  );
}
