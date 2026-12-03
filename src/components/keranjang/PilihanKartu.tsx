import type { ReactNode } from "react";

/** Pilihan radio berbentuk kartu (layanan kirim & metode bayar). */
export function PilihanKartu({ nama, nilai, on, mati, judul, ket, kanan, onPilih }: {
  nama: string; nilai: string; on: boolean; mati?: boolean; judul: ReactNode; ket: ReactNode; kanan?: ReactNode; onPilih: () => void;
}) {
  return (
    <label className={`mb-2 grid grid-cols-[auto_1fr_auto] items-center gap-2.5 rounded-[14px] border-[1.5px] bg-white px-3.5 py-2.5 font-normal ${on ? "border-tinta" : "border-garis"} ${mati ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>
      <input type="radio" name={nama} value={nilai} checked={on} disabled={mati} onChange={onPilih} className="m-0 accent-tinta" />
      <span><b className="font-semibold">{judul}</b><small className="block text-xs text-redup">{ket}</small></span>
      {kanan && <span className="text-sm font-semibold whitespace-nowrap">{kanan}</span>}
    </label>
  );
}
