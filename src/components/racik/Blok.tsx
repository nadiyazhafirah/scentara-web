import type { ReactNode } from "react";

/** Kartu bernomor (A, B, C) di tiap langkah racik. */
export function Blok({ huruf, judul, ket, children, className = "" }: { huruf: string; judul: ReactNode; ket?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div data-muncul className={`panel px-4 py-[18px] md:px-6 md:py-[22px] ${className}`}>
      <div className="mb-4 flex items-start gap-3.5">
        <span className="grid size-[30px] flex-none place-items-center rounded-[10px] bg-blush text-sm font-semibold">{huruf}</span>
        <div>
          <h2 className="my-0.5 text-[1.08rem]">{judul}</h2>
          {ket && <p className="m-0 text-sm leading-snug text-redup">{ket}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

export const labelKecil = "mb-2 block text-xs font-semibold text-tinta";
export const isianLembut = "border-transparent! bg-panel! focus:border-tinta! focus:bg-white! focus:outline-none";
