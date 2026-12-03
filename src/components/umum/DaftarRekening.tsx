import type { Rekening } from "@/lib/shared/types";

/** Kotak nomor rekening tujuan transfer. */
export function DaftarRekening({ rekening, putih = false }: { rekening: Rekening[]; putih?: boolean }) {
  return (
    <div className="my-2 grid gap-2">
      {rekening.map((r) => (
        <div key={r.bank + r.nomor} className={`grid grid-cols-[80px_1fr] gap-x-3 rounded-xl px-3.5 py-2.5 ${putih ? "bg-white" : "bg-panel"}`}>
          <b>{r.bank}</b>
          <span className="font-semibold tracking-wide tabular-nums">{r.nomor}</span>
          <small className="col-start-2 text-redup">a.n. {r.atasNama}</small>
        </div>
      ))}
    </div>
  );
}
