// Gambaran hasil racikan: karakter aroma, kapan cocok dipakai, perkiraan daya tahan dan sebaran.
import { NAMA_KARAKTER, WARNA_KARAKTER, gambaranHasil } from "@/lib/shared/racik-pintar";
import type { Formula } from "@/lib/shared/types";

function Meter({ label, teks, nilai, warna }: { label: string; teks: string; nilai: number; warna: string }) {
  return (
    <div className="rounded-xl bg-white px-3 py-2.5 shadow-[inset_0_0_0_1px_var(--color-garis)]">
      <div className="flex items-baseline justify-between gap-2">
        <b className="text-[0.72rem] font-semibold text-redup uppercase">{label}</b>
        <span className="text-right text-sm">{teks}</span>
      </div>
      <i className="mt-2 block h-1.5 overflow-hidden rounded-full bg-black/5">
        <i className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.round(nilai * 100)}%`, background: warna }} />
      </i>
    </div>
  );
}

export function GambaranHasil({ f, ringkas }: { f: Formula; ringkas?: boolean }) {
  const g = gambaranHasil(f);
  return (
    <section aria-label="Gambaran hasil" className="mt-3 rounded-[14px] bg-[#f9f5fc] px-3.5 py-3">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <b className="text-xs tracking-[0.08em] uppercase">Gambaran hasil</b>
        <span className="text-sm">{g.kesan}</span>
      </div>
      {/* Satu batang bertumpuk: porsi tiap karakter */}
      <div className="flex h-3 overflow-hidden rounded-full bg-black/5" role="img"
        aria-label={g.profil.filter(([, v]) => v > 0.02).map(([k, v]) => `${NAMA_KARAKTER[k]} ${Math.round(v * 100)}%`).join(", ")}>
        {g.profil.filter(([, v]) => v > 0.02).map(([k, v]) => (
          <i key={k} className="block h-full transition-[width] duration-500" style={{ width: `${v * 100}%`, background: WARNA_KARAKTER[k] }} />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-redup">
        {g.profil.filter(([, v]) => v > 0.02).map(([k, v]) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: WARNA_KARAKTER[k] }} />{NAMA_KARAKTER[k]} <b className="font-semibold text-tinta tabular-nums">{Math.round(v * 100)}%</b>
          </span>
        ))}
      </div>
      <div className="mt-3 grid gap-2">
        <Meter label="Daya tahan" teks={g.tahan.teks} nilai={g.tahan.nilai} warna="#8a6bc4" />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-redup">Cocok untuk</span>
        {g.waktu.map((w) => <span key={w} className="rounded-full bg-white px-2.5 py-0.5 shadow-[inset_0_0_0_1px_var(--color-garis)]">{w}</span>)}
        <span className="rounded-full bg-white px-2.5 py-0.5 shadow-[inset_0_0_0_1px_var(--color-garis)]">{f.konsentrasi?.nama}</span>
      </div>
    </section>
  );
}
