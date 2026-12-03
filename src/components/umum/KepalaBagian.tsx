import type { ReactNode } from "react";

/** Judul bagian + keterangan kecil, dengan tempat tombol di kanan. */
export function KepalaBagian({ judul, ket, kanan, className = "" }: { judul: ReactNode; ket?: ReactNode; kanan?: ReactNode; className?: string }) {
  return (
    <div className={`mb-3.5 flex items-end justify-between gap-3 ${className}`}>
      <div>
        <h2 className="m-0">{judul}</h2>
        {ket && <p className="mt-0.5 mb-0 text-sm text-redup">{ket}</p>}
      </div>
      {kanan}
    </div>
  );
}
