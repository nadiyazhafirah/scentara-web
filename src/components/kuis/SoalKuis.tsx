"use client";
// Satu pertanyaan kuis dengan pilihan berbentuk kartu.
import type { JawabanKuis, PertanyaanKuis } from "@/lib/shared/kuis";

interface Props {
  q: PertanyaanKuis;
  nomor: number;
  total: number;
  jawaban: JawabanKuis;
  onPilih: (id: string) => void;
  onKembali: () => void;
  onLanjut: () => void;
}

export function SoalKuis({ q, nomor, total, jawaban, onPilih, onKembali, onLanjut }: Props) {
  const dipilih = ([] as string[]).concat(jawaban[q.id] ?? []);
  return (
    <section className="panel mx-auto max-w-[720px] md:p-8" aria-live="polite">
      <div className="mb-4 flex items-center gap-3">
        <span className="hint whitespace-nowrap">Pertanyaan {nomor} dari {total}</span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-garis" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={nomor}>
          <i className="block h-full rounded-full bg-tinta transition-[width] duration-300" style={{ width: `${(nomor / total) * 100}%` }} />
        </div>
      </div>
      <h2 className="mb-1">{q.judul}</h2>
      <p className="hint mt-0">{q.ket ?? (q.tipe === "satu" ? "Pilih satu." : "")}</p>
      <div className={`my-5 grid gap-2.5 ${q.pilihan.length > 6 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"}`}>
        {q.pilihan.map((p) => {
          const on = dipilih.includes(p.id);
          return (
            <button key={p.id} type="button" aria-pressed={on} onClick={() => onPilih(p.id)}
              className={`grid grid-cols-[auto_1fr] items-center gap-x-3 rounded-2xl border-[1.5px] px-4 py-3 text-left transition hover:-translate-y-0.5 ${on ? "border-tinta bg-[#f9f4fd] shadow-[0_0_0_1px_var(--color-tinta)]" : "border-garis bg-white"}`}>
              <span className="row-span-2 text-2xl" aria-hidden="true">{p.ikon}</span>
              <b className="font-semibold">{p.label}</b>
              {p.ket && <small className="text-xs text-redup">{p.ket}</small>}
            </button>
          );
        })}
      </div>
      <div className="flex justify-between gap-3">
        <button type="button" className={`btn btn-ghost ${nomor === 1 ? "invisible" : ""}`} onClick={onKembali}>Kembali</button>
        <button type="button" className="btn" disabled={!dipilih.length} onClick={onLanjut}>{nomor === total ? "Lihat hasil" : "Lanjut"}</button>
      </div>
    </section>
  );
}
