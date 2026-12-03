"use client";
// Ubah formula dengan bahasa sehari-hari: "lebih manis", "lebih segar", dst. Bisa diurungkan.
import { ARAH } from "@/lib/shared/racik-pintar";

interface Props {
  penyesuaian: string[];
  bisaUrung: boolean;
  onArah: (id: string) => void;
  onUrung: () => void;
  onAwal: () => void;
}

export function SesuaikanFormula({ penyesuaian, bisaUrung, onArah, onUrung, onAwal }: Props) {
  return (
    <section aria-labelledby="judulSesuaikan" className="mt-4 rounded-[14px] border border-dashed border-[#d9c7ee] px-3.5 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <b id="judulSesuaikan" className="text-sm">Kurang pas? Sesuaikan dengan satu ketukan</b>
        {bisaUrung && (
          <span className="flex gap-3 text-xs">
            <button type="button" className="text-redup underline underline-offset-2 hover:text-tinta" onClick={onUrung}>Urungkan</button>
            <button type="button" className="text-redup underline underline-offset-2 hover:text-tinta" onClick={onAwal}>Kembali ke awal</button>
          </span>
        )}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {ARAH.map((a) => (
          <button key={a.id} type="button" className="chip chip-tinta px-3 py-1.5 text-xs hover:border-tinta" onClick={() => onArah(a.id)}>{a.label}</button>
        ))}
      </div>
      <p className="mt-2 mb-0 text-xs leading-snug text-redup">
        {penyesuaian.length
          ? <>Sudah disesuaikan: <b className="font-semibold text-tinta">{penyesuaian.join(" → ")}</b>. Kadar bahan pilihanmu ikut bergeser sedikit, total tetap 100%.</>
          : "Komposisi digeser otomatis dan total tetap 100%. Peracik kami tetap memeriksa formula sebelum diracik."}
      </p>
    </section>
  );
}
