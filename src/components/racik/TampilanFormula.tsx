// Piramida aroma hasil racikan: top, heart, base beserta persen dan alasannya.
import { Piramida } from "@/components/umum/Piramida";
import { warnaAroma } from "@/lib/shared/warna";
import { GambaranHasil } from "./GambaranHasil";
import type { Formula, Lapisan, NoteFormula, SumberAI } from "@/lib/shared/types";

interface Props {
  f: Formula;
  sumber?: SumberAI | null;
  ringkas?: boolean;
  /** true bila bahan ini dipilih sendiri oleh pelanggan. */
  pilihanmu?: (nama: string) => boolean;
}

function LapisanNote({ judul, sub, list, lap, ringkas, pilihanmu }: { judul: string; sub: string; list: NoteFormula[]; lap: Lapisan; ringkas?: boolean; pilihanmu?: (n: string) => boolean }) {
  return (
    <div className="rounded-[14px] bg-panel px-3.5 py-3">
      <div className="mb-2 flex items-baseline gap-2"><b className="text-xs tracking-[0.08em] uppercase">{judul}</b><span className="text-xs text-redup">{sub}</span></div>
      {list.map((n, i) => {
        const warna = warnaAroma(n.bahan, lap);
        return (
          <div key={i} className="grid grid-cols-[14px_1fr] items-start gap-2.5 border-black/5 py-1.5 [&+&]:border-t">
            <span className="dot mt-[3px]" style={{ background: warna }} />
            <div>
              <div className="flex justify-between gap-2 text-sm">
                <span>{n.bahan}{pilihanmu?.(n.bahan) && <> <span className="tag">pilihanmu</span></>}</span>
                <b className="tabular-nums">{n.persen}%</b>
              </div>
              <i className="my-1 block h-1 overflow-hidden rounded bg-black/5"><i className="block h-full rounded" style={{ width: `${Math.min(100, n.persen * 2.5)}%`, background: warna }} /></i>
              {!ringkas && <small className="block text-xs leading-snug text-redup">{n.alasan}</small>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function TampilanFormula({ f, sumber, ringkas, pilihanmu }: Props) {
  return (
    <>
      {!ringkas && (
        <div className="flex items-start justify-between gap-3">
          <div><span className="eyebrow mb-2">Formula untukmu</span></div>
          {(sumber === "claude" || sumber === "gemini") && (
            <span className="rounded-md bg-[#e6f2ea] px-2 py-0.5 text-xs font-semibold text-ok">
              {sumber === "claude" ? "Diracik AI Claude" : "Diracik AI Gemini"}
            </span>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-redup">
        {f.keluarga_aroma}
        {f.mood.map((m) => <span key={m} className="rounded-full bg-panel px-2.5 py-0.5 text-tinta">{m}</span>)}
      </div>
      <p className="mt-3 mb-4">{f.deskripsi}</p>
      {!ringkas && <Piramida notes={{ top: f.top_notes.map((n) => n.bahan), heart: f.heart_notes.map((n) => n.bahan), base: f.base_notes.map((n) => n.bahan) }} />}
      <div className="grid gap-2.5">
        <LapisanNote judul="Top" sub="kesan pertama" list={f.top_notes} lap="top" ringkas={ringkas} pilihanmu={pilihanmu} />
        <LapisanNote judul="Heart" sub="inti aroma" list={f.heart_notes} lap="heart" ringkas={ringkas} pilihanmu={pilihanmu} />
        <LapisanNote judul="Base" sub="jejak akhir" list={f.base_notes} lap="base" ringkas={ringkas} pilihanmu={pilihanmu} />
      </div>
      <GambaranHasil f={f} ringkas={ringkas} />
    </>
  );
}
